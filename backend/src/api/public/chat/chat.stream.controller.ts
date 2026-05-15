import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../../lib/app-error";
import { verifyTurnstileToken } from "../../../lib/captcha/turnstile.service";
import {
  chunkResponseText,
  resolveChatResponse,
} from "../../../lib/chat/chat-orchestrator.service";
import { evaluateRateLimit } from "../../../lib/rate-limit/rate-limit.service";
import { recordSecurityTelemetry } from "../../../lib/telemetry/chat-security-telemetry.service";
import {
  ChatRequestContextSchema,
  ChatStreamRequestSchema,
  TurnstileVerifySchema,
} from "../../../schemas/chat.schema";

const sleep = async (ms: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const getClientIp = (req: Request): string => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }

  return req.ip ?? "unknown";
};

const isKnownBotUserAgent = (user_agent: string): boolean => {
  const normalized = user_agent.toLowerCase();
  return /(curl|wget|python-requests|postman|headless|bot|spider)/.test(
    normalized,
  );
};

const repeated_prompt_tracker = new Map<
  string,
  { prompt: string; count: number }
>();

export const chatStreamController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsed_body = ChatStreamRequestSchema.safeParse(req.body);

    if (!parsed_body.success) {
      res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request body",
          fields: parsed_body.error.flatten(),
        },
      });
      return;
    }

    const client_ip = getClientIp(req);
    const user_agent = req.headers["user-agent"] ?? "";
    ChatRequestContextSchema.safeParse({
      client_ip,
      user_agent: typeof user_agent === "string" ? user_agent : undefined,
    });

    const rate_limit = evaluateRateLimit(client_ip);
    if (!rate_limit.is_allowed) {
      void recordSecurityTelemetry({
        event_type: "RATE_LIMIT_HIT",
        client_key: client_ip,
        provider_requested: parsed_body.data.provider,
        status_code: 429,
      });

      res.status(429).json({
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: "Rate limit exceeded",
          retry_after_seconds: rate_limit.retry_after_seconds,
        },
      });
      return;
    }

    const tracked = repeated_prompt_tracker.get(client_ip);
    const normalized_prompt = parsed_body.data.prompt.trim().toLowerCase();
    const repeated_count =
      tracked && tracked.prompt === normalized_prompt ? tracked.count + 1 : 1;

    repeated_prompt_tracker.set(client_ip, {
      prompt: normalized_prompt,
      count: repeated_count,
    });

    const suspicious_by_repetition = repeated_count >= 3;
    const suspicious_by_user_agent =
      typeof user_agent === "string" ? isKnownBotUserAgent(user_agent) : false;

    const needs_captcha = suspicious_by_repetition || suspicious_by_user_agent;

    if (needs_captcha) {
      if (!parsed_body.data.turnstile_token) {
        res.status(401).json({
          success: false,
          error: {
            code: "CAPTCHA_REQUIRED_OR_FAILED",
            message: "Verification challenge required",
          },
        });
        return;
      }

      const verify_result = await verifyTurnstileToken(
        parsed_body.data.turnstile_token,
        client_ip,
      );

      if (!verify_result.is_valid) {
        res.status(401).json({
          success: false,
          error: {
            code: "CAPTCHA_REQUIRED_OR_FAILED",
            message: "Verification failed",
            fields: verify_result.error_codes,
          },
        });
        return;
      }
    }

    const resolved = await resolveChatResponse(
      parsed_body.data.provider,
      parsed_body.data.prompt,
      parsed_body.data.model,
    );

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    res.write(
      `event: start\ndata: ${JSON.stringify({ provider_used: resolved.response.provider_used, model_used: resolved.response.model_used })}\n\n`,
    );

    if (resolved.fallback_notice) {
      res.write(
        `event: notice\ndata: ${JSON.stringify({ code: "PROVIDER_FALLBACK", message: resolved.fallback_notice })}\n\n`,
      );

      void recordSecurityTelemetry({
        event_type: "PROVIDER_FALLBACK",
        client_key: client_ip,
        provider_requested: parsed_body.data.provider,
        provider_used: resolved.response.provider_used,
        status_code: 200,
      });
    }

    const chunks = chunkResponseText(resolved.response.text);

    for (const chunk of chunks) {
      res.write(`event: delta\ndata: ${JSON.stringify({ text: chunk })}\n\n`);
      await sleep(12);
    }

    res.write(`event: done\ndata: ${JSON.stringify({ completed: true })}\n\n`);
    res.end();
  } catch (error) {
    next(error);
  }
};

export const challengeVerifyController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsed_body = TurnstileVerifySchema.safeParse(req.body);

    if (!parsed_body.success) {
      res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request body",
          fields: parsed_body.error.flatten(),
        },
      });
      return;
    }

    const verify_result = await verifyTurnstileToken(
      parsed_body.data.turnstile_token,
    );

    if (!verify_result.is_valid) {
      res.status(401).json({
        success: false,
        error: {
          code: "CHALLENGE_INVALID",
          message: "Captcha challenge failed",
          fields: verify_result.error_codes,
        },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        verified: true,
        challenge_ttl_seconds: 180,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const appErrorMiddleware = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (error instanceof AppError) {
    res.status(error.status_code).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        retryable: error.is_retryable,
      },
    });
    return;
  }

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Unexpected server error",
    },
  });
};
