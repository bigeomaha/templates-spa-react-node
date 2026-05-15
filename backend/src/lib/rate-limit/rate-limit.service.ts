interface IRateLimitDecision {
  is_allowed: boolean;
  retry_after_seconds: number;
  reason: "minute" | "hour" | "allowed";
}

interface IRequestWindow {
  timestamps_ms: number[];
}

const ip_windows = new Map<string, IRequestWindow>();

const MINUTE_WINDOW_MS = 60_000;
const HOUR_WINDOW_MS = 3_600_000;

const getMinuteLimit = (): number => {
  return Number(process.env.CHAT_RATE_MINUTE_LIMIT ?? "10");
};

const getHourLimit = (): number => {
  return Number(process.env.CHAT_RATE_HOUR_LIMIT ?? "100");
};

const pruneWindow = (timestamps_ms: number[], now_ms: number): number[] => {
  return timestamps_ms.filter((value) => now_ms - value <= HOUR_WINDOW_MS);
};

export const evaluateRateLimit = (client_key: string): IRateLimitDecision => {
  const now_ms = Date.now();
  const minute_limit = getMinuteLimit();
  const hour_limit = getHourLimit();

  const existing = ip_windows.get(client_key);
  const timestamps_ms = pruneWindow(existing?.timestamps_ms ?? [], now_ms);

  const minute_count = timestamps_ms.filter(
    (value) => now_ms - value <= MINUTE_WINDOW_MS,
  ).length;
  const hour_count = timestamps_ms.length;

  if (minute_count >= minute_limit) {
    const oldest_minute = timestamps_ms.find(
      (value) => now_ms - value <= MINUTE_WINDOW_MS,
    );
    const retry_after_seconds = oldest_minute
      ? Math.max(
          1,
          Math.ceil((MINUTE_WINDOW_MS - (now_ms - oldest_minute)) / 1000),
        )
      : 60;

    ip_windows.set(client_key, { timestamps_ms });

    return {
      is_allowed: false,
      retry_after_seconds,
      reason: "minute",
    };
  }

  if (hour_count >= hour_limit) {
    const oldest_hour = timestamps_ms[0];
    const retry_after_seconds = oldest_hour
      ? Math.max(1, Math.ceil((HOUR_WINDOW_MS - (now_ms - oldest_hour)) / 1000))
      : 3600;

    ip_windows.set(client_key, { timestamps_ms });

    return {
      is_allowed: false,
      retry_after_seconds,
      reason: "hour",
    };
  }

  timestamps_ms.push(now_ms);
  ip_windows.set(client_key, { timestamps_ms });

  return {
    is_allowed: true,
    retry_after_seconds: 0,
    reason: "allowed",
  };
};
