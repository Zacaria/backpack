// STUB — replaced by the hero subagent. Contract: <Hero onCreate={() => ...} /> renders the whole
// hero section (id="hero"), including the h1, sub, compat line and both actions.
export function Hero({ onCreate }: { onCreate: () => void }) {
  return (
    <section id="hero" className="hero">
      <h1>Your voice, in every AI you use.</h1>
      <p>
        Your AI writes like you, not like an AI. Your style travels with you from one tool to the
        next.
      </p>
      <p>Works with Claude, ChatGPT, Codex and Gemini.</p>
      <button onClick={onCreate}>Create your account</button>
      <a href="#install">Install in your AI ↓</a>
    </section>
  );
}
