import { AppError } from "../../app-error";
import type {
  IAiProvider,
  IProviderRequest,
  IProviderResponse,
} from "../ai-provider.interface";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_ANTHROPIC_MODEL = "claude-3-5-haiku-latest";

interface IAnthropicContent {
  type: string;
  text?: string;
}

interface IAnthropicResponse {
  content?: IAnthropicContent[];
}

export class AnthropicProvider implements IAiProvider {
  public readonly provider_name = "claude" as const;

  public async generateResponse(
    input: IProviderRequest,
  ): Promise<IProviderResponse> {
    const api_key = process.env.ANTHROPIC_API_KEY;

    if (!api_key) {
      throw new AppError(
        "ANTHROPIC_API_KEY missing",
        502,
        "PROVIDER_ERROR",
        true,
      );
    }

    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: input.model ?? DEFAULT_ANTHROPIC_MODEL,
        max_tokens: 800,
        messages: [{ role: "user", content: input.prompt }],
      }),
    });

    if (!response.ok) {
      throw new AppError(
        `Anthropic request failed with status ${response.status}`,
        502,
        "PROVIDER_ERROR",
        true,
      );
    }

    const payload = (await response.json()) as IAnthropicResponse;
    const text = (payload.content ?? [])
      .filter((chunk) => chunk.type === "text" && Boolean(chunk.text))
      .map((chunk) => chunk.text ?? "")
      .join("\n")
      .trim();

    if (!text) {
      throw new AppError(
        "Anthropic returned empty text",
        502,
        "PROVIDER_ERROR",
        true,
      );
    }

    return {
      provider_used: this.provider_name,
      model_used: input.model ?? DEFAULT_ANTHROPIC_MODEL,
      text,
    };
  }
}
