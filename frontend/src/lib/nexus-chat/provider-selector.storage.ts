import type { ProviderName } from "./types";

const STORAGE_KEY = "nexus_provider_selection";

export interface IProviderSelection {
  provider: ProviderName;
  model: string;
}

export const getDefaultSelection = (): IProviderSelection => {
  return {
    provider: "gpt",
    model: "gpt-4.1-mini",
  };
};

export const loadProviderSelection = (): IProviderSelection => {
  if (typeof window === "undefined") {
    return getDefaultSelection();
  }

  const raw_value = window.localStorage.getItem(STORAGE_KEY);

  if (!raw_value) {
    return getDefaultSelection();
  }

  try {
    const parsed = JSON.parse(raw_value) as IProviderSelection;

    if (
      (parsed.provider === "gpt" || parsed.provider === "claude") &&
      typeof parsed.model === "string" &&
      parsed.model.length > 0
    ) {
      return parsed;
    }

    return getDefaultSelection();
  } catch {
    return getDefaultSelection();
  }
};

export const saveProviderSelection = (selection: IProviderSelection): void => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
};
