import { z } from "zod";

export const providerEnum = z.enum(["gpt", "claude"]);

export const ChatStreamRequestSchema = z.object({
  prompt: z.string().trim().min(1).max(6000),
  provider: providerEnum,
  model: z.string().trim().min(1).max(120).optional(),
  client_session_id: z.string().trim().min(1).max(120).optional(),
  turnstile_token: z.string().trim().min(1).max(4096).optional(),
});

export const TurnstileVerifySchema = z.object({
  turnstile_token: z.string().trim().min(1).max(4096),
  client_session_id: z.string().trim().min(1).max(120).optional(),
});

export const ChatRequestContextSchema = z.object({
  user_agent: z.string().trim().max(512).optional(),
  client_ip: z.string().trim().max(128).optional(),
});

export type ChatStreamRequest = z.infer<typeof ChatStreamRequestSchema>;
