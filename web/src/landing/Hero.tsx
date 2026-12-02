import { useEffect, useRef } from "react";
import claude from "./logos/claude-color.svg";
import openai from "./logos/openai.svg";
import codex from "./logos/codex-color.svg";
import gemini from "./logos/gemini-color.svg";
import { skillV2 } from "./run";
import "./hero.css";

const destinations = [
  { name: "Claude", logo: claude },
  { name: "ChatGPT", logo: openai },
  { name: "Codex", logo: codex },
  { name: "Gemini", logo: gemini },
];
const rules = skillV2
  .split("\n")
  .filter((line) => line.startsWith("- "))
  .map((line) => line.slice(2));

export function Hero({ action, onAction }: { action: string; onAction: () => void }) {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    let idle = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => {
      import("./hero-gl")
        .then(({ startHero }) => {
          if (!cancelled && scene.current) dispose = startHero(scene.current);
        })
        .catch(() => {
          /* The static scene remains visible. */
        });
    };
    const frame = requestAnimationFrame(() => {
      if ("requestIdleCallback" in window)
        idle = window.requestIdleCallback(load, { timeout: 1000 });
      else timer = setTimeout(load, 100);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
      dispose?.();
    };
  }, []);
  return (
    <section id="hero" className="hero">
      <div className="hero__inner">
        <div className="hero__copy">
          <div className="hero__eyebrow">
            <span /> MCP · https://bagaj.io/mcp
          </div>
          <h1>
            Your voice, in <em>every AI</em> you use.
          </h1>
          <p className="hero__sub">
            Your AI writes like you, not like an AI. Your style travels with you from one tool to
            the next.
          </p>
          <div className="hero__actions">
            <button type="button" onClick={onAction}>
              {action} <span aria-hidden="true">↗</span>
            </button>
            <a href="#install">Install in your AI ↓</a>
          </div>
          <p className="hero__compat">Works with Claude, ChatGPT, Codex and Gemini.</p>
        </div>
        <div className="hero__scene" ref={scene}>
          <div className="hero__fallback" aria-hidden="true" />
          <canvas className="hero__canvas" aria-hidden="true" />
          <div className="hero__source" data-source>
            <span className="hero__source-dot" />
            <span className="hero__source-label">my-voice · SKILL.md · v2</span>
          </div>
          <div className="hero__nodes">
            {destinations.map((destination, i) => (
              <div className="hero__node" data-node key={destination.name}>
                <div className="hero__node-head">
                  <span className="hero__logo">
                    <img
                      src={destination.logo}
                      alt=""
                      className={destination.name === "ChatGPT" ? "hero__logo--invert" : ""}
                    />
                  </span>
                  <span>{destination.name}</span>
                  <span className="hero__node-index">0{i + 1}</span>
                </div>
                <span className="hero__rule" data-rule data-full-rule={rules[i]}>
                  {rules[i]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
