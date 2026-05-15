import React from "react";

interface INexusWelcomeCompProps {
  on_start_chat: (prefill_prompt?: string) => void;
}

const SUGGESTED_PROMPTS = [
  "What are Eric's strongest architecture skills?",
  "Show AI governance examples from recent projects",
  "How did Eric scale systems under production load?",
];

export function NexusWelcomeComp({
  on_start_chat,
}: INexusWelcomeCompProps): JSX.Element {
  return (
    <section className="nx-welcome" aria-label="Nexus welcome">
      <div className="nx-welcome-ring" aria-hidden="true" />
      <h2 className="nx-welcome-title">NEXUS</h2>
      <p className="nx-welcome-copy">
        Executive intelligence mode is ready. Ask anything about Eric's career,
        systems work, and delivery impact.
      </p>
      <div className="nx-welcome-prompts">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="nx-prompt-chip"
            onClick={(): void => on_start_chat(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="nx-start-btn"
        onClick={(): void => on_start_chat()}
      >
        Start chat
      </button>
    </section>
  );
}
