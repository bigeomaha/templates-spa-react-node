import type { Request, Response } from "express";

export const chatHealthController = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    data: {
      api: "ok",
      redis: process.env.REDIS_URL ? "configured" : "missing",
      providers: {
        openai: process.env.OPENAI_API_KEY ? "configured" : "missing_key",
        anthropic: process.env.ANTHROPIC_API_KEY ? "configured" : "missing_key",
      },
      node_version: process.version,
    },
  });
};
