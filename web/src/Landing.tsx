import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { useNavigate } from "react-router";
import { api } from "./lib/api";
import { Hero } from "./landing/Hero";
import { How } from "./landing/How";
import { installTools } from "./landing/install";
import claude from "./landing/logos/claude-color.svg";
import codex from "./landing/logos/codex-color.svg";
import openai from "./landing/logos/openai.svg";
import gemini from "./landing/logos/gemini-color.svg";
import copilot from "./landing/logos/githubcopilot.svg";
import "./landing/landing.css";

const logos: Record<string, string> = { claude, codex, openai, gemini, copilot };
const monochrome = new Set(["openai", "copilot"]);
const prompt = "Here are 3 texts I wrote. Build my voice skill in Bagaj.";
// Pricing copy: docs/landing/script.md section 4b. Limits decided by Zacaria (2 Dec 2026);
// only the current version of each skill counts. Add a plan or a limits line here, the cards follow.
type Plan = {
  name: string;
  price: string;
  per?: string;
  line?: string;
  limits?: string;
  action: { label: string; create?: true; href?: string; soon?: true };
};
const pricingTitle = "Free for you. Let's talk for your business.";
const plans: Plan[] = [
  {
    name: "Personal",
    price: "Free",
    line: "Your own skills, your own writing, in every AI you use.",
    limits: "25 skills · 150,000 characters",
    action: { label: "Create your account", create: true },
  },
  {
    name: "Plus",
    price: "€4",
    per: "/month",
    limits: "100 skills · 1,000,000 characters",
    action: { label: "Coming soon", soon: true },
  },
  {
    name: "Business",
    price: "Let's talk",
    line: "Bagaj for your team or your clients. We set it up with you.",
    action: {
      label: "Talk to us",
      href: "mailto:z@havesomecode.io?subject=Bagaj%20for%20business",
    },
  },
];
const pricingNote = "Only the current version of each skill counts. Version history is free.";
type Mode = "up" | "in";

function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(`[^`]+`)/g)
        .map((part, i) => (part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part))}
    </>
  );
}
export function CopyBlock({ text, inline = false }: { text: string; inline?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const code = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setError(false);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setError(true);
      if (code.current) {
        const range = document.createRange();
        range.selectNodeContents(code.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  }
  const button = (
    <button
      type="button"
      className="button button-secondary landing-copy"
      onClick={() => void copy()}
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
  return (
    <div className={inline ? "prompt-copy" : "copy-block"}>
      {inline ? (
        <p>
          Then send your AI: <code ref={code}>{text}</code> and paste your texts.
        </p>
      ) : (
        <pre>
          <code ref={code}>
            {text.split(/([ \n])/).map((part, i) =>
              part === " " || part === "\n" ? (
                part
              ) : (
                <span key={i} className="nowrap">
                  {part}
                </span>
              ),
            )}
          </code>
        </pre>
      )}
      {button}
      {error && (
        <p className="error" role="alert">
          Could not copy. Select the text and copy it manually.
        </p>
      )}
    </div>
  );
}
export function InstallPicker() {
  const [selected, setSelected] = useState(0);
  const tool = installTools[selected];
  return (
    <>
      <div className="install-tabs" role="tablist" aria-label="AI tools">
        {installTools.map((item, index) => (
          <button
            key={item.id}
            id={`tool-${item.id}`}
            role="tab"
            aria-selected={selected === index}
            aria-controls={`panel-${item.id}`}
            onClick={() => setSelected(index)}
          >
            <img
              className={monochrome.has(item.logo) ? "logo-mono" : ""}
              src={logos[item.logo]}
              alt=""
            />
            {item.name}
          </button>
        ))}
      </div>
      <div
        className="install-panel card"
        role="tabpanel"
        id={`panel-${tool.id}`}
        aria-labelledby={`tool-${tool.id}`}
      >
        <p>
          <InlineCode text={tool.sentence} />
        </p>
        <CopyBlock key={tool.id} text={tool.copy} />
        {tool.steps && (
          <ol className="steps">
            {tool.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        {tool.after && (
          <p className="install-after">
            <InlineCode text={tool.after} />
          </p>
        )}
      </div>
      <CopyBlock text={prompt} inline />
    </>
  );
}
export function Landing({
  authCard,
  error,
  footer,
  next,
  signedIn,
}: {
  authCard: (mode: Mode) => ReactNode;
  error: string;
  footer: ReactNode;
  next: boolean;
  signedIn: boolean;
}) {
  const navigate = useNavigate();
  const [plusAvailable, setPlusAvailable] = useState(false);
  useEffect(() => {
    void api
      .plus()
      .then((result) => setPlusAvailable(result.available))
      .catch(() => {});
  }, []);
  const [mode, setMode] = useState<Mode>(next ? "in" : "up");
  const [authKey, setAuthKey] = useState(0);
  const focusAccount = useRef(false);
  useEffect(() => {
    if (!focusAccount.current) return;
    focusAccount.current = false;
    document
      .querySelector<HTMLInputElement>('#account input[autocomplete="name"]')
      ?.focus({ preventScroll: true });
  }, [authKey]);
  useEffect(() => {
    if (next) document.getElementById("account")?.scrollIntoView();
  }, [next]);
  const openSkills = () => navigate("/skills");
  const create = () => (signedIn ? openSkills() : goAccount("up", true));
  function goAccount(target: Mode, focus = false) {
    focusAccount.current = focus;
    setMode(target);
    setAuthKey((key) => key + 1);
    document.getElementById("account")?.scrollIntoView();
  }
  return (
    <div className="lp">
      <header className="lp-nav">
        <a href="#hero" className="lp-wordmark">
          <img className="wordmark-mark" src="/brand/bagaj-mark-on-dark.svg" alt="" />
          Bagaj
        </a>
        <nav aria-label="Main navigation">
          <a className="lp-nav-link" href="#how">
            How it works
          </a>
          <a className="lp-nav-link" href="#install">
            Install
          </a>
          <a className="lp-nav-link" href="#pricing">
            Pricing
          </a>
          {signedIn ? (
            <button className="lp-button" onClick={openSkills}>
              Open my skills
            </button>
          ) : (
            <>
              <button className="lp-signin" onClick={() => goAccount("in")}>
                Sign in
              </button>
              <button className="lp-button" onClick={() => goAccount("up", true)}>
                Create account
              </button>
            </>
          )}
        </nav>
      </header>
      <main>
        <Hero action={signedIn ? "Open my skills" : "Create your account"} onAction={create} />
        <How />
        <section id="install" className="lp-section install-section">
          <div className="lp-kicker">02 — INSTALL</div>
          <h2>
            Install in your <em>AI</em>
          </h2>
          <p className="section-intro">Pick your tool, copy, paste.</p>
          <InstallPicker />
        </section>
        <section id="yours" className="lp-section yours-section">
          <div>
            <div className="lp-kicker">03 — YOURS</div>
            <h2>
              Your skills stay <em>readable</em>
            </h2>
            <p>
              Your voice is a plain <code>SKILL.md</code> file in the open Agent Skills format. Read
              it, edit it, delete it, from your AI or from bagaj.io.
            </p>
            <p>
              Choose whether your AI saves changes right away or asks first. Choose whether it may
              quote short passages from your texts.
            </p>
          </div>
          <div className="settings-visual">
            <div className="visual-label">get_settings()</div>
            <pre>{'{"updateMode":"auto","excerpts":false}'}</pre>
            <picture>
              <source media="(max-width: 760px)" srcSet="/landing/settings-390.webp" />
              <img
                src="/landing/settings.webp"
                alt="Bagaj settings"
                width="1240"
                height="618"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
        </section>
        <section id="pricing" className="lp-section pricing-section">
          <div className="lp-kicker">04 — PRICING</div>
          <h2>{pricingTitle}</h2>
          <div className="price-grid">
            {plans.map((original) => {
              const plan =
                original.name === "Plus" && plusAvailable
                  ? { ...original, action: { label: "Get Plus", href: "/settings#plan" } }
                  : original;
              return (
                <div key={plan.name} className={`price-card${plan.action.soon ? " soon" : ""}`}>
                  <div className="lp-kicker">{plan.name}</div>
                  <h3>
                    {plan.price}
                    {plan.per && <small>{plan.per}</small>}
                  </h3>
                  {plan.line && <p className="price-line">{plan.line}</p>}
                  {plan.limits && <p className="price-limits">{plan.limits}</p>}
                  {plan.action.create ? (
                    <button className="lp-button" onClick={create}>
                      {signedIn ? "Open my skills" : plan.action.label} <span>↗</span>
                    </button>
                  ) : plan.action.href ? (
                    <a className="lp-button" href={plan.action.href}>
                      {plan.action.label} <span>↗</span>
                    </a>
                  ) : (
                    <button className="lp-button" disabled>
                      {plan.action.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <p className="price-note">
            {pricingNote} <a href="/terms">Terms</a>
          </p>
        </section>
        <section id="account" className="account-band">
          <div>
            <div className="lp-kicker">BAGAJ / YOUR VOICE</div>
            <h2>
              Your words, wherever you <em>work.</em>
            </h2>
            <a href="#install">Install in your AI ↗</a>
          </div>
          <div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            {signedIn ? (
              <button className="lp-button" onClick={openSkills}>
                Open my skills <span>↗</span>
              </button>
            ) : (
              <div key={authKey}>{authCard(mode)}</div>
            )}
          </div>
        </section>
      </main>
      <div className="lp-footer">{footer}</div>
    </div>
  );
}
