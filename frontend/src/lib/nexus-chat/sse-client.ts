import type { IStreamEvent, IStreamPayload } from "./types";

interface IStreamResult {
  completed: boolean;
  error_message?: string;
}

const parseEventBlock = (block: string): IStreamEvent | null => {
  const lines = block.split("\n");
  const event_line = lines.find((line) => line.startsWith("event:"));
  const data_line = lines.find((line) => line.startsWith("data:"));

  if (!event_line || !data_line) {
    return null;
  }

  const type = event_line.replace("event:", "").trim();
  const data_raw = data_line.replace("data:", "").trim();

  try {
    const data = JSON.parse(data_raw) as Record<string, unknown>;

    if (
      type === "start" ||
      type === "delta" ||
      type === "notice" ||
      type === "done" ||
      type === "error"
    ) {
      return { type, data };
    }

    return null;
  } catch {
    return null;
  }
};

export const streamChatResponse = async (
  api_base_url: string,
  payload: IStreamPayload,
  on_event: (event: IStreamEvent) => void,
): Promise<IStreamResult> => {
  const response = await fetch(`${api_base_url}/api/public/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error_payload = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;

    return {
      completed: false,
      error_message: error_payload?.error?.message ?? "Request failed",
    };
  }

  if (!response.body) {
    return {
      completed: false,
      error_message: "No stream body returned",
    };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const read_result = await reader.read();

    if (read_result.done) {
      break;
    }

    buffer += decoder.decode(read_result.value, { stream: true });

    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      const event = parseEventBlock(block);
      if (event) {
        on_event(event);
      }
    }
  }

  return {
    completed: true,
  };
};
