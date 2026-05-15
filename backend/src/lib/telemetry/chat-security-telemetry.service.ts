import { createHash } from "crypto";

import { getPrisma } from "../db";

interface ITelemetryInput {
  event_type: string;
  client_key: string;
  provider_requested?: string;
  provider_used?: string;
  status_code?: number;
}

const hashClientKey = (client_key: string): string => {
  return createHash("sha256").update(client_key).digest("hex");
};

export const recordSecurityTelemetry = async (
  input: ITelemetryInput,
): Promise<void> => {
  const telemetry_enabled = process.env.CHAT_SECURITY_TELEMETRY_ENABLED === "1";

  if (!telemetry_enabled) {
    return;
  }

  try {
    await getPrisma().chatSecurityEvent.create({
      data: {
        event_type: input.event_type,
        ip_hash: hashClientKey(input.client_key),
        provider_requested: input.provider_requested,
        provider_used: input.provider_used,
        model_requested: null,
        model_used: null,
        request_id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        status_code: input.status_code ?? 200,
      },
    });
  } catch {
    // Telemetry should never block chat delivery.
  }
};
