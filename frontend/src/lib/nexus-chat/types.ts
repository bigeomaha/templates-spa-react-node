export const PROVIDER_NAME = {
  gpt: "gpt",
  claude: "claude",
} as const;

export type ProviderName = (typeof PROVIDER_NAME)[keyof typeof PROVIDER_NAME];

export interface IChatTurn {
  turn_id: string;
  role: "user" | "nexus" | "system";
  content: string;
  content_html?: string;
  timestamp: string;
  citations?: string[];
}

export interface IStreamPayload {
  prompt: string;
  provider: ProviderName;
  model: string;
  turnstile_token?: string;
}

export interface IStreamEvent {
  type: "start" | "delta" | "notice" | "done" | "error";
  data: Record<string, unknown>;
}
