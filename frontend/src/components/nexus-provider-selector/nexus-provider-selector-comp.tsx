import React from "react";
import type { ChangeEvent } from "react";

import type { ProviderName } from "../../lib/nexus-chat/types";

interface INexusProviderSelectorCompProps {
  provider: ProviderName;
  model: string;
  is_disabled: boolean;
  on_change: (provider: ProviderName, model: string) => void;
}

const GPT_MODELS = ["gpt-4.1-mini"];
const CLAUDE_MODELS = ["claude-3-5-haiku-latest", "claude-3-5-sonnet-latest"];

const PROVIDER_MODEL_OPTIONS = [
  {
    value: "gpt|gpt-4.1-mini",
    label: "GPT 4.1-mini",
  },
  {
    value: "claude|claude-3-5-haiku-latest",
    label: "Claude Haiku",
  },
  {
    value: "claude|claude-3-5-sonnet-latest",
    label: "Claude Sonnet",
  },
] as const;

export function NexusProviderSelectorComp({
  provider,
  model,
  is_disabled,
  on_change,
}: INexusProviderSelectorCompProps): JSX.Element {
  const selected_value = `${provider}|${model}`;

  const onSelectionChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const [next_provider, next_model] = event.target.value.split("|");

    if (
      (next_provider === "gpt" || next_provider === "claude") &&
      typeof next_model === "string" &&
      next_model.length > 0
    ) {
      on_change(next_provider, next_model);
    }
  };

  return (
    <div className="nx-provider-inline">
      <select
        id="nx-provider-select"
        className="nx-provider-select nx-provider-select-compact"
        value={selected_value}
        onChange={onSelectionChange}
        disabled={is_disabled}
        aria-label="Select AI provider and model"
      >
        {PROVIDER_MODEL_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
