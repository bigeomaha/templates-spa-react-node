import { AppError } from "../app-error";
import {
  getFallbackProviderName,
  getProviderByName,
} from "../ai-provider/ai-provider.factory";
import type {
  IProviderResponse,
  ProviderName,
} from "../ai-provider/ai-provider.interface";

export interface IResolvedChatResponse {
  response: IProviderResponse;
  fallback_used: boolean;
  fallback_notice: string | null;
}

export const resolveChatResponse = async (
  provider_name: ProviderName,
  prompt: string,
  model?: string,
): Promise<IResolvedChatResponse> => {
  const primary_provider = getProviderByName(provider_name);

  try {
    const response = await primary_provider.generateResponse({
      prompt,
      model,
    });

    return {
      response,
      fallback_used: false,
      fallback_notice: null,
    };
  } catch (error) {
    const fallback_provider_name = getFallbackProviderName(provider_name);
    const fallback_provider = getProviderByName(fallback_provider_name);

    try {
      const response = await fallback_provider.generateResponse({
        prompt,
      });

      return {
        response,
        fallback_used: true,
        fallback_notice: `Switched to ${fallback_provider_name.toUpperCase()} due to provider issue.`,
      };
    } catch {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError("Both providers failed", 502, "PROVIDER_ERROR", true);
    }
  }
};

export const chunkResponseText = (text: string): string[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];

  for (let index = 0; index < words.length; index += 6) {
    chunks.push(`${words.slice(index, index + 6).join(" ")} `);
  }

  return chunks;
};
