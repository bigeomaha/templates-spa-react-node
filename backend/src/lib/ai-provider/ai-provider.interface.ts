export const PROVIDER_NAME = {
  gpt: "gpt",
  claude: "claude",
} as const;

export type ProviderName = (typeof PROVIDER_NAME)[keyof typeof PROVIDER_NAME];

export interface IChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface IProviderResponse {
  provider_used: ProviderName;
  model_used: string;
  text: string;
}

export interface IProviderRequest {
  prompt: string;
  model?: string;
  messages?: IChatMessage[];
}

export interface IAiProvider {
  provider_name: ProviderName;
  generateResponse(input: IProviderRequest): Promise<IProviderResponse>;
}
