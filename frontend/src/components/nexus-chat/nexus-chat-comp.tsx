"use client";

import React from "react";

import {
  getDefaultSelection,
  loadProviderSelection,
  saveProviderSelection,
} from "../../lib/nexus-chat/provider-selector.storage";
import { streamChatResponse } from "../../lib/nexus-chat/sse-client";
import type { IChatTurn, ProviderName } from "../../lib/nexus-chat/types";
import { NexusProviderSelectorComp } from "../nexus-provider-selector/nexus-provider-selector-comp";

interface INexusState {
  turns: IChatTurn[];
  input: string;
  is_streaming: boolean;
  error_message: string | null;
  fallback_notice: string | null;
  selected_provider: ProviderName;
  selected_model: string;
}

interface INexusChatCompProps {
  api_base_url: string;
}

interface ICareerMetaItem {
  key: string;
  value: string;
  class_name: string;
}

const CAREER_META_ITEMS: ICareerMetaItem[] = [
  { key: "Experience", value: "20+ Yrs", class_name: "val-amber" },
  { key: "Projects", value: "12 Loaded", class_name: "val-blue" },
  { key: "Skills", value: "60+ Domains", class_name: "nx-meta-val-teal" },
  { key: "Arch", value: "SaaS · AI · Infra", class_name: "val-coral" },
];

const INITIAL_TURNS: IChatTurn[] = [];

const makeTurnId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const nowTimestamp = (): string => {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function NexusChatComp({
  api_base_url,
}: INexusChatCompProps): JSX.Element {
  const default_selection = React.useMemo(() => getDefaultSelection(), []);

  const [state, setState] = React.useState<INexusState>({
    turns: INITIAL_TURNS,
    input: "",
    is_streaming: false,
    error_message: null,
    fallback_notice: null,
    selected_provider: default_selection.provider,
    selected_model: default_selection.model,
  });

  React.useEffect((): void => {
    const loaded = loadProviderSelection();
    setState((previous_state) => ({
      ...previous_state,
      selected_provider: loaded.provider,
      selected_model: loaded.model,
    }));
  }, []);

  const onProviderChange = (provider: ProviderName, model: string): void => {
    saveProviderSelection({ provider, model });
    setState((previous_state) => ({
      ...previous_state,
      selected_provider: provider,
      selected_model: model,
    }));
  };

  const onSubmit = async (): Promise<void> => {
    const prompt = state.input.trim();

    if (!prompt || state.is_streaming) {
      return;
    }

    const user_turn: IChatTurn = {
      turn_id: makeTurnId(),
      role: "user",
      content: prompt,
      timestamp: nowTimestamp(),
    };

    const assistant_turn_id = makeTurnId();

    setState((previous_state) => ({
      ...previous_state,
      turns: [
        ...previous_state.turns,
        user_turn,
        {
          turn_id: assistant_turn_id,
          role: "nexus",
          content: "",
          timestamp: nowTimestamp(),
        },
      ],
      input: "",
      is_streaming: true,
      error_message: null,
      fallback_notice: null,
    }));

    const result = await streamChatResponse(
      api_base_url,
      {
        prompt,
        provider: state.selected_provider,
        model: state.selected_model,
      },
      (event): void => {
        setState((previous_state) => {
          if (event.type === "delta") {
            return {
              ...previous_state,
              turns: previous_state.turns.map((turn) => {
                if (turn.turn_id !== assistant_turn_id) {
                  return turn;
                }

                return {
                  ...turn,
                  content: `${turn.content}${String(event.data.text ?? "")}`,
                };
              }),
            };
          }

          if (event.type === "notice") {
            return {
              ...previous_state,
              fallback_notice: String(event.data.message ?? ""),
            };
          }

          return previous_state;
        });
      },
    );

    setState((previous_state) => ({
      ...previous_state,
      is_streaming: false,
      error_message: result.completed
        ? null
        : (result.error_message ?? "Request failed"),
    }));
  };

  const onInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      void onSubmit();
    }
  };

  return <div></div>;
}
