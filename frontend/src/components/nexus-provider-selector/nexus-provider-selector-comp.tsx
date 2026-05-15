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

export function NexusProviderSelectorComp({
  provider,
  model,
  is_disabled,
  on_change,
}: INexusProviderSelectorCompProps): JSX.Element {
  const current_models = provider === "gpt" ? GPT_MODELS : CLAUDE_MODELS;

  const onProviderChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const next_provider = event.target.value as ProviderName;
    const default_model =
      next_provider === "gpt" ? GPT_MODELS[0] : CLAUDE_MODELS[0];

    on_change(next_provider, default_model);
  };

  const onModelChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    on_change(provider, event.target.value);
  };

  return (
    <div className="nx-provider-row">
      <label className="nx-provider-label" htmlFor="nx-provider-select">
        provider
      </label>
      <select
        id="nx-provider-select"
        className="nx-provider-select"
        value={provider}
        onChange={onProviderChange}
        disabled={is_disabled}
        aria-label="Select AI provider"
      >
        <option value="gpt">GPT</option>
        <option value="claude">Claude</option>
      </select>
      <select
        className="nx-provider-select"
        value={model}
        onChange={onModelChange}
        disabled={is_disabled}
        aria-label="Select model"
      >
        {current_models.map((model_name) => (
          <option key={model_name} value={model_name}>
            {model_name}
          </option>
        ))}
      </select>
    </div>
  );
}
