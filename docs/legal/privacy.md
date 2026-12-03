# Bagaj privacy policy

Last updated: 3 December 2026

Bagaj is published by HaveSomeCode. It stores the skills your AI agent uses, such as a "my voice" skill that describes how you write, and serves them back to your agent through MCP. This page explains what we keep, where it goes, how long we keep it and how to have it removed.

## What we store

- **Your account details:** the email address and the name you gave when you signed up. We use them to sign you in and to contact you about your account. We need both to create an account.
- **Google sign-in.** If you choose "Continue with Google", Google sends us your name, your email address and your profile picture. We store them in your account, with the identifier of your Google account and the sign-in tokens Google issues. Bagaj does not use those tokens to read anything from your Google account. Google sign-in and email sign-in lead to the same account when they use the same address.
- **Plus subscription.** Only if you open the checkout for Plus. We keep the Stripe customer identifier, the Stripe subscription identifier, the subscription status (for example active or canceled), the date the current period ends, whether it will end at the next renewal, the start date and the date you withdrew, if you did. Bagaj does not receive or store your card number or billing details: you enter them on Stripe's page and Stripe keeps them (see "Who receives your data").
- **Your skills.** Each skill is a Markdown file, with its version history.
- **Your settings**, for example whether skill updates apply automatically and whether verbatim excerpts are allowed.
- **Sign-in sessions.** For each session we record the IP address and the browser user agent it was opened from. We use them to keep you signed in and to protect your account.
- **Connected AI apps.** For each app you connect to Bagaj (Claude, ChatGPT or another), we keep the app name, the date it was connected and the date it was last used. We also keep the access tokens that let the app reach your skills, stored in hashed form. These tokens belong to the connection between Bagaj and your AI app. They are separate from the Google sign-in tokens above.
- **Request logs.** Cloudflare, which hosts Bagaj, logs the requests made to the service (see "Who receives your data").

Bagaj sets one kind of cookie: the one that keeps you signed in, whether you use your email or Google. The service needs it to work, so there is no cookie banner. Bagaj has no advertising. If you open the Plus checkout, you leave bagaj.io for a page run by Stripe, which has its own cookies under its own policy.

## How we measure use

- **Visits to bagaj.io** are counted with Cloudflare Web Analytics. It sets no cookie, stores nothing on your device and does not follow you across sites.
- **Use of the service.** We record a few events to know whether Bagaj helps: an account was created (with Google or with email), an AI app was connected (Claude, ChatGPT, Codex, Copilot, Gemini or another), a Bagaj tool was called (its name and whether it worked), a skill was created or updated. Each event carries a code derived from your account, not your email or your name. It never contains the text of your skills or what you ask your agent.

We do not store the texts you paste into your chat or the drafts your agent writes. Those stay in your conversation with your AI provider. A skill only reaches Bagaj when your agent saves it.

## How it is protected

Everything travels over HTTPS and is encrypted at rest. Bagaj is not zero-knowledge: our service can read your skills in order to serve them to you. Because a skill can contain details about you, avoid putting in it anything you would not want stored on a hosted service.

## What we do with your data

- We use it to run Bagaj and nothing else.
- We never train models on your data.
- We do not sell it.

## Legal basis

- **To run your account and your skills** (account details, Google sign-in details, skills, settings, connected apps). This is needed to provide the service you signed up for. The legal basis is the contract between you and us.
- **To sell and manage Plus** (the subscription details above). This is needed to provide the subscription you chose. The legal basis is the contract between you and us.
- **To keep the service secure** (the IP address and user agent of your sessions, and request logs). We have a legitimate interest in protecting accounts and finding faults. You can object to this (see "Your rights").
- **To measure use** (visit counts and the usage events above). We have a legitimate interest in knowing whether Bagaj is useful and what to improve. You can object to this (see "Your rights").

## Your AI provider

When your agent loads a skill, the skill is sent to the AI provider you connected (Claude, ChatGPT, Gemini or another). From that point the provider's own terms and privacy policy apply. We do not control what the provider does with it.

## Who receives your data

- **Cloudflare** hosts Bagaj and processes the requests made to it, including the request logs it keeps, the visit counts and the usage events.
- **Google**, if you use "Continue with Google". Google tells us your name, email address and profile picture, and learns that you sign in to Bagaj. Google's privacy policy applies to what it does with that.
- **Stripe**, if you open the checkout for Plus. Bagaj sends Stripe your email address, so it appears on the payment form, and your Bagaj account identifier, so the payment can be matched to your account. You give Stripe your card and billing details directly. Stripe then tells Bagaj about your subscription: its identifiers, status and dates. Stripe's privacy policy applies to what it does with your data, and Stripe keeps its own records of your payments under its own rules.
- **The AI provider you connect** receives the skills your agent loads.

Nobody else receives it.

## Outside the European Union

Cloudflare, Inc. and Google LLC are American companies. Both are on the EU-U.S. Data Privacy Framework list (checked on 2 December 2026 at dataprivacyframework.gov), which the European Commission recognises as giving data an adequate level of protection.

The AI providers are also American. When your agent loads a skill, it goes to the provider you chose, at your request, under that provider's own terms.

## How long we keep it

- Your account, skills, version history and settings are kept until you delete them or ask us to delete your account.
- Your subscription details stay in your account until you delete it. We do not remove them when a subscription ends. Stripe keeps its own records for periods we do not control.
- Sign-in sessions expire 7 days after you last used them. An expired session no longer signs you in.
- Connected-app access tokens last 1 hour. Refresh tokens last 60 days. After that the app has to be connected again.
- Request logs are kept by Cloudflare for at most 7 days.
- Usage events are kept by Cloudflare for 3 months.
- The law may require us to keep some identification data longer (see "Deleting your data").

## Your rights

Under the GDPR you can:

- ask for a copy of the data we hold about you (access);
- have inaccurate data corrected (correction);
- have your data deleted (deletion);
- ask us to limit how we use your data while a request is examined (restriction);
- receive your skills and settings in a portable format (portability);
- object to how we use your data (objection).

You can also tell us what should happen to your data after your death.

To use any of these, write to z@havesomecode.io from the address you signed up with. We answer within one month.

If you think we handled your data badly, you can complain to the CNIL, the French data protection authority (cnil.fr).

## Deleting your data

You can ask us to delete your account at any time. We delete your account email and name, skills, version history, settings, sign-in sessions, Google sign-in details and subscription details. If you have Plus, cancel it in Settings first. What Stripe holds is deleted under Stripe's own rules, not ours. See the [support page](support.md) for how.

We may keep the identification data that French law requires hosting providers to keep, for the period the law sets.

## Who is responsible

Bagaj is published by HaveSomeCode, which is responsible for the data described on this page. Contact: z@havesomecode.io.

## Changes

If this policy changes, we update the date above.

## Contact

z@havesomecode.io
