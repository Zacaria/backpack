import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "motion/react";
import { Check, Copy } from "lucide-react";
import { DiffView } from "@/components/DiffView";
import { heroDiff } from "./landing/demo";
import { installTools } from "./landing/install";
import claude from "./landing/logos/claude-color.svg";
import codex from "./landing/logos/codex-color.svg";
import openai from "./landing/logos/openai.svg";
import gemini from "./landing/logos/gemini-color.svg";

const logos: Record<string, string> = { claude, codex, openai, gemini };
const prompt = "Here are 3 texts I wrote. Build my voice skill in Bagaj.";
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
            <img src={logos[item.logo]} alt="" />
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
const pictureSizes: Record<string, [number, number]> = {
  consent: [1120, 1040],
  skill: [1400, 952],
  history: [1400, 980],
  settings: [1400, 672],
};
function Picture({ name, alt }: { name: string; alt: string }) {
  const [width, height] = pictureSizes[name];
  return (
    <img
      className="landing-picture"
      src={`/landing/${name}.webp`}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
    />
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
  const heroRef = useRef<HTMLDivElement>(null);
  const inView = useInView(heroRef, { once: true });
  useEffect(() => {
    if (next) document.getElementById("account")?.scrollIntoView();
  }, [next]);
  function goAccount(target: Mode, focus = false) {
    setMode(target);
    setAuthKey((key) => key + 1);
    document.getElementById("account")?.scrollIntoView();
    if (focus)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLInputElement>('#account input[autocomplete="name"]')
          ?.focus({ preventScroll: true }),
      );
  }
  return (
    <div className="landing">
      <header id="nav" className="landing-nav">
        <a href="#" className="wordmark">
          <img className="wordmark-mark" src="/brand/bagaj-mark.svg" alt="" />
          Bagaj
        </a>
        <nav aria-label="Main navigation">
          <a className="landing-nav-link" href="#how">
            How it works
          </a>
          <a className="landing-nav-link" href="#install">
            Install
          </a>
          <button className="landing-signin" onClick={() => goAccount("in")}>
            Sign in
          </button>
          <button className="button button-primary" onClick={() => goAccount("up", true)}>
            Create account
          </button>
        </nav>
      </header>
      <main>
        <section id="hero" className="landing-hero">
          <div>
            <h1>Your voice, in every AI you use.</h1>
            <p className="landing-lead">
              Your AI writes like you, not like an AI. Your style travels with you from one tool to
              the next.
            </p>
            <p className="landing-compat">Works with Claude, ChatGPT, Codex and Gemini.</p>
            <div className="hero-actions">
              <button className="button button-primary" onClick={() => goAccount("up", true)}>
                Create your account
              </button>
              <a href="#install">Install in your AI ↓</a>
            </div>
          </div>
          <div className="hero-diff card" ref={heroRef}>
            <div className="hero-diff-head">
              <strong className="mono">my-voice</strong>
              <span className="badge">v2</span>
              <span className="badge">from your AI</span>
            </div>
            <DiffView diff={heroDiff} reveal={inView} />
          </div>
        </section>
        <section id="how" className="landing-section">
          <h2>How it works</h2>
          <div className="story-row">
            <div>
              <h3>Connect your AI</h3>
              <p>One link, once. Your AI asks Bagaj for your voice every time it writes for you.</p>
            </div>
            <Picture name="consent" alt="Bagaj consent screen with Approve" />
          </div>
          <div className="story-row reverse">
            <div>
              <h3>Share three texts</h3>
              <p>
                Send three things you wrote yourself. Your AI turns them into a{" "}
                <code>my-voice</code> skill and saves it in Bagaj.
              </p>
            </div>
            <div>
              <blockquote className="landing-quote">{prompt}</blockquote>
              <Picture name="skill" alt="the my-voice skill saved in Bagaj" />
            </div>
          </div>
          <div className="story-row">
            <div>
              <h3>Correct it once, it stays corrected</h3>
              <p>
                When you fix a draft, your AI updates the skill and shows you the diff. Every
                version is kept, so you can go back.
              </p>
            </div>
            <Picture name="history" alt="version history with the diff" />
          </div>
        </section>
        <section id="install" className="landing-section">
          <h2>Install in your AI</h2>
          <p className="section-intro">Pick your tool, copy, paste.</p>
          <InstallPicker />
        </section>
        <section id="yours" className="landing-section yours-row">
          <div>
            <h2>Your skills stay readable</h2>
            <p>
              Your voice is a plain <code>SKILL.md</code> file in the open Agent Skills format. Read
              it, edit it, delete it, from your AI or from bagaj.io.
            </p>
            <p>
              Choose whether your AI saves changes right away or asks first. Choose whether it may
              quote short passages from your texts.
            </p>
          </div>
          <Picture name="settings" alt="Bagaj settings" />
        </section>
        <section id="account" className="landing-section account-band">
          <div>
            <h2>Your words, wherever you work.</h2>
            <a href="#install">Install in your AI</a>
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
      {footer}
    </div>
  );
}
