import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { Hero } from "./landing/Hero";
import { How } from "./landing/How";
import { installTools } from "./landing/install";
import claude from "./landing/logos/claude-color.svg";
import codex from "./landing/logos/codex-color.svg";
import openai from "./landing/logos/openai.svg";
import gemini from "./landing/logos/gemini-color.svg";
import "./landing/tokens.css";
import "./landing/landing.css";

const logos: Record<string, string> = { claude, codex, openai, gemini };
const prompt = "Here are 3 texts I wrote. Build my voice skill in Bagaj.";
const pricing = {
  title: "Pricing",
  personal: "Personal",
  free: "Free",
  create: "Create your account",
  business: "Business",
  talk: "Let's talk",
};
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
export function Landing({
  authCard,
  error,
  footer,
  next,
}: {
  authCard: (mode: Mode) => ReactNode;
  error: string;
  footer: ReactNode;
  next: boolean;
}) {
  const [mode, setMode] = useState<Mode>(next ? "in" : "up");
  const [authKey, setAuthKey] = useState(0);
  const [selected, setSelected] = useState(0);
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
  function goAccount(target: Mode, focus = false) {
    focusAccount.current = focus;
    setMode(target);
    setAuthKey((key) => key + 1);
    document.getElementById("account")?.scrollIntoView();
  }
  const tool = installTools[selected];
  return (
    <div className="lp">
      <header className="lp-nav">
        <a href="#hero" className="lp-wordmark">
          Bagaj<span>.</span>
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
          <button className="lp-signin" onClick={() => goAccount("in")}>
            Sign in
          </button>
          <button className="lp-button" onClick={() => goAccount("up", true)}>
            Create account
          </button>
        </nav>
      </header>
      <main>
        <Hero onCreate={() => goAccount("up", true)} />
        <How />
        <section id="install" className="lp-section install-section">
          <div className="lp-kicker">02 — INSTALL</div>
          <h2>
            Install in your <em>AI</em>
          </h2>
          <p className="section-intro">Pick your tool, copy, paste.</p>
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
                  className={item.logo === "openai" ? "invert" : ""}
                  src={logos[item.logo]}
                  alt=""
                />
                {item.name}
              </button>
            ))}
          </div>
          <div
            className="install-panel"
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
            <img
              src="/landing/settings.webp"
              alt="Bagaj settings"
              width="1400"
              height="672"
              loading="lazy"
              decoding="async"
            />
          </div>
        </section>
        <section id="pricing" className="lp-section pricing-section">
          <div className="lp-kicker">05 — PRICING</div>
          <h2>{pricing.title}</h2>
          <div className="price-grid">
            <div className="price-card">
              <div className="lp-kicker">{pricing.personal}</div>
              <h3>{pricing.free}</h3>
              <button className="lp-button" onClick={() => goAccount("up", true)}>
                {pricing.create} <span>↗</span>
              </button>
            </div>
            <div className="price-card business">
              <div className="lp-kicker">{pricing.business}</div>
              <h3>{pricing.talk}</h3>
              <a
                className="lp-button"
                href="mailto:z@havesomecode.io?subject=Bagaj%20for%20business"
              >
                {pricing.talk} <span>↗</span>
              </a>
            </div>
          </div>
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
            <div key={authKey}>{authCard(mode)}</div>
          </div>
        </section>
      </main>
      <div className="lp-footer">{footer}</div>
    </div>
  );
}
