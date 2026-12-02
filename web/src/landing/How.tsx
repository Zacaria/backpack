import { useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { diffLines } from "diff";
import { installTools } from "./install";
import {
  buildPrompt,
  sourceTexts,
  buildCalls,
  correctionPrompt,
  correctCalls,
  skillV1,
  skillV2,
  versions,
} from "./run";

function Scene({
  children,
  title,
  description,
  number,
}: {
  children: ReactNode;
  title: string;
  description: ReactNode;
  number: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.1 });
  const reduced = useReducedMotion();
  const [replay, setReplay] = useState(0);
  return (
    <article className="how-scene" ref={ref}>
      <div className="scene-copy">
        <div className="scene-index">{number} / 03</div>
        <h3>{title}</h3>
        <p>{description}</p>
        <button className="replay" onClick={() => setReplay((v) => v + 1)}>
          ↻ replay
        </button>
      </div>
      <motion.div
        key={replay}
        className={`scene-visual${visible ? " is-visible" : ""}`}
        initial={reduced ? false : { opacity: 1, y: 20 }}
        animate={{ opacity: 1, y: visible || reduced ? 0 : 20 }}
        transition={{ duration: 0.65 }}
      >
        {children}
      </motion.div>
    </article>
  );
}
function Calls({ calls }: { calls: typeof buildCalls }) {
  return (
    <div className="calls">
      <div className="visual-label">tool call</div>
      {calls.map((call, i) => (
        <div key={i}>
          → {call.tool}(
          {Object.entries(call.args)
            .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
            .join(", ")}
          )
        </div>
      ))}
    </div>
  );
}
function Skill({ version }: { version: 1 | 2 }) {
  const parts = diffLines(skillV1, skillV2);
  return (
    <pre className="skill-text" aria-label={`SKILL.md v${version}`}>
      {parts.map((part, i) => {
        if ((version === 1 && part.added) || (version === 2 && part.removed)) return null;
        return (
          <span key={i} className={part.added ? "added" : part.removed ? "removed" : ""}>
            {part.value}
          </span>
        );
      })}
    </pre>
  );
}
export function How() {
  const [version, setVersion] = useState<1 | 2>(2);
  const command = installTools.find((tool) => tool.id === "claude-code")!.copy;
  return (
    <section id="how" className="lp-section how-section">
      <div className="lp-kicker">01 — HOW IT WORKS</div>
      <h2>
        How it <em>works</em>
      </h2>
      <Scene
        number="01"
        title="Connect your AI"
        description="One link, once. Your AI asks Bagaj for your voice every time it writes for you."
      >
        <div className="visual-shell connect-visual">
          <div className="visual-label">
            <span className="live-dot" /> claude code
          </div>
          <div className="terminal-command">
            <span>$</span> {command}
          </div>
          <div className="terminal-route">/mcp → bagaj → sign in</div>
          <div className="connect-grid">
            <img
              src="/landing/consent.webp"
              alt="Bagaj consent screen"
              width="1120"
              height="1040"
              loading="lazy"
              decoding="async"
            />
            <div className="tool-list">
              <div className="visual-label">bagaj / tools</div>
              {["get_settings", "list_skills", "get_skill", "save_skill"].map((name) => (
                <div key={name}>↗ {name}</div>
              ))}
            </div>
          </div>
        </div>
      </Scene>
      <Scene
        number="02"
        title="Share three texts"
        description={
          <>
            Send three things you wrote yourself. Your AI turns them into a <code>my-voice</code>{" "}
            skill and saves it in Bagaj.
          </>
        }
      >
        <div className="visual-shell">
          <div className="chat-bubble">{buildPrompt}</div>
          <div className="source-cards">
            {sourceTexts.map((item) => (
              <div className="source-card" key={item.label}>
                <div className="visual-label">{item.label}</div>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <div className="flow-arrow">↓</div>
          <div className="build-grid">
            <div className="skill-panel">
              <div className="panel-heading">
                <span>SKILL.md</span>
                <span>v1</span>
              </div>
              <Skill version={1} />
            </div>
            <div>
              <Calls calls={buildCalls} />
              <div className="skill-link">
                v1
                <br />
                bagaj.io/skills/my-voice
              </div>
            </div>
          </div>
        </div>
      </Scene>
      <Scene
        number="03"
        title="Correct it once, it stays corrected"
        description="When you fix a draft, your AI updates the skill and shows you the diff. Every version is kept, so you can go back."
      >
        <div className="visual-shell">
          <div className="chat-bubble correction">
            {correctionPrompt
              .split(/(!|Best regards)/g)
              .map((part, i) =>
                part === "!" || part === "Best regards" ? <mark key={i}>{part}</mark> : part,
              )}
          </div>
          <Calls calls={correctCalls} />
          <div className="diff-panel">
            <div className="panel-heading">
              <span>SKILL.md</span>
              <span>v1 → v2</span>
            </div>
            {diffLines(skillV1, skillV2)
              .filter((part) => part.added || part.removed)
              .map((part, i) => (
                <pre key={i} className={part.added ? "diff-added" : "diff-removed"}>
                  {part.value}
                </pre>
              ))}
          </div>
          <div className="history-panel">
            <div className="visual-label">VERSION HISTORY</div>
            <div className="timeline">
              {[...versions].reverse().map((v) => (
                <div key={v.version}>
                  <strong>● v{v.version}</strong>
                  <time>
                    {new Date(v.createdAt)
                      .toLocaleString("en-GB", {
                        timeZone: "UTC",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false,
                      })
                      .replace(",", " ·")}{" "}
                    UTC
                  </time>
                  <span>{v.source}</span>
                  {v.note && <p>{v.note}</p>}
                </div>
              ))}
            </div>
            <div className="version-tabs" role="group" aria-label="Skill versions">
              {([1, 2] as const).map((v) => (
                <button key={v} aria-pressed={version === v} onClick={() => setVersion(v)}>
                  v{v}
                </button>
              ))}
            </div>
            <Skill version={version} />
          </div>
        </div>
      </Scene>
    </section>
  );
}
