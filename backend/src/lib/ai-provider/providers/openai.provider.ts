import { AppError } from "../../app-error";
import type {
  IAiProvider,
  IProviderRequest,
  IProviderResponse,
} from "../ai-provider.interface";

const OPENAI_API_URL = "https://api.openai.com/v1/responses";
const DEFAULT_OPENAI_MODEL = "gpt-4.1-mini";

interface IOpenAIResponse {
  output_text?: string;
}

export class OpenAiProvider implements IAiProvider {
  public readonly provider_name = "gpt" as const;

  public async generateResponse(
    input: IProviderRequest,
  ): Promise<IProviderResponse> {
    const api_key = process.env.OPENAI_API_KEY;

    if (!api_key) {
      throw new AppError("OPENAI_API_KEY missing", 502, "PROVIDER_ERROR", true);
    }

    const response = await fetch(OPENAI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${api_key}`,
      },
      body: JSON.stringify({
        model: input.model ?? DEFAULT_OPENAI_MODEL,
        input: input.prompt,
      }),
    });

    if (!response.ok) {
      throw new AppError(
        `OpenAI request failed with status ${response.status}`,
        502,
        "PROVIDER_ERROR",
        true,
      );
    }

    const payload = (await response.json()) as IOpenAIResponse;
    const text = (payload.output_text ?? "").trim();

    if (!text) {
      throw new AppError(
        "OpenAI returned empty text",
        502,
        "PROVIDER_ERROR",
        true,
      );
    }

    return {
      provider_used: this.provider_name,
      model_used: input.model ?? DEFAULT_OPENAI_MODEL,
      text,
    };
  }
}
