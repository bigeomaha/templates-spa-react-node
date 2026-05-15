import { AppError } from "../app-error";
import type { IAiProvider, ProviderName } from "./ai-provider.interface";
import { AnthropicProvider } from "./providers/anthropic.provider";
import { OpenAiProvider } from "./providers/openai.provider";

const openai_provider = new OpenAiProvider();
const anthropic_provider = new AnthropicProvider();

export const getProviderByName = (provider_name: ProviderName): IAiProvider => {
  switch (provider_name) {
    case "gpt":
      return openai_provider;
    case "claude":
      return anthropic_provider;
    default:
      throw new AppError(
        "Unsupported provider",
        400,
        "VALIDATION_ERROR",
        false,
      );
  }
};

export const getFallbackProviderName = (
  provider_name: ProviderName,
): ProviderName => {
  if (provider_name === "gpt") {
    return "claude";
  }

  return "gpt";
};
