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
import { NexusWaitingIndicatorComp } from "../nexus-waiting-indicator/nexus-waiting-indicator-comp";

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

  return (
    <section className="nexus-chat-root" aria-label="Nexus chat content">
      <div className="nx-metabar">
        <div className="nx-meta-l">
          {CAREER_META_ITEMS.map((item) => (
            <span className="nx-meta-item" key={item.key}>
              <span className="nx-meta-key">{item.key}</span>
              <span className={`nx-meta-val ${item.class_name}`}>
                {item.value}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="nx-transcript" role="log" aria-live="polite">
        {state.turns.map((turn, index) => {
          const is_user = turn.role === "user";
          const is_nexus = turn.role === "nexus";

          return (
            <React.Fragment key={turn.turn_id}>
              <article className="nx-turn">
                <time className="nx-ts">{turn.timestamp}</time>
                <div className="nx-turn-body">
                  <span
                    className={`nx-speaker ${is_user ? "spk-you" : "spk-nexus"}`}
                  >
                    {is_user ? "YOU" : "NEXUS"}
                  </span>

                  {is_nexus && turn.content_html ? (
                    <div
                      className="nx-msg msg-nexus"
                      dangerouslySetInnerHTML={{ __html: turn.content_html }}
                    />
                  ) : (
                    <p className={`nx-msg ${is_user ? "msg-you" : "msg-nexus"}`}>
                      {turn.content}
                    </p>
                  )}

                  {is_nexus && turn.citations && turn.citations.length > 0 ? (
                    <div className="nx-cites">
                      {turn.citations.map((citation) => (
                        <span className="nx-cite" key={`${turn.turn_id}-${citation}`}>
                          {citation}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>

              {index < state.turns.length - 1 ? (
                <div className="nx-turn-divider" aria-hidden="true" />
              ) : null}
            </React.Fragment>
          );
        })}

        {state.fallback_notice ? (
          <p className="nx-system-notice">{state.fallback_notice}</p>
        ) : null}

        {state.error_message ? (
          <p className="nx-system-error" role="alert">
            {state.error_message}
          </p>
        ) : null}

        <NexusWaitingIndicatorComp
          is_visible={state.is_streaming}
          timestamp={nowTimestamp()}
        />
      </div>

      <div className="nx-section-rule" aria-hidden="true" />

      <div className="nx-input-zone">
        <div className="nx-input-top">
          <span className="nx-input-label">query //</span>
          <div className="nx-input-controls">
            <NexusProviderSelectorComp
              provider={state.selected_provider}
              model={state.selected_model}
              is_disabled={state.is_streaming}
              on_change={onProviderChange}
            />

            <div className="nx-input-hints">
            <span className="nx-hint-tag">stream on</span>
            <span className="nx-hint-tag">citations on</span>
            </div>
          </div>
        </div>

        <div className="nx-input-row">
          <span className="nx-prompt-sym">›</span>
          <input
            className="nx-input-field"
            value={state.input}
            onChange={(event): void =>
              setState((previous_state) => ({
                ...previous_state,
                input: event.target.value,
              }))
            }
            onKeyDown={onInputKeyDown}
            placeholder="ask nexus anything about Eric's career..."
            aria-label="Nexus prompt"
          />
          <button
            type="button"
            className="nx-send-btn"
            onClick={(): void => {
              void onSubmit();
            }}
            disabled={state.is_streaming}
          >
            send
          </button>
        </div>
      </div>

      <div className="nx-footer">
        <div className="nx-footer-item">
          <span className="nx-fpip fp-live" aria-hidden="true" />
          sse streaming
        </div>
        <div className="nx-footer-item">
          <span className="nx-fpip fp-dim" aria-hidden="true" />
          {state.selected_provider === "claude" ? "claude haiku" : "gpt-4.1-mini"}
        </div>
        <div className="nx-footer-item">
          <span className="nx-fpip fp-teal" aria-hidden="true" />
          Mode <span className="nx-footer-mode">Deep Analysis</span>
        </div>
      </div>
    </section>
  );
}
