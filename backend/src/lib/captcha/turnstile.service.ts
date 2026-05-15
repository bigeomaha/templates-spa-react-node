export interface ITurnstileVerifyResult {
  is_valid: boolean;
  error_codes: string[];
}

interface ITurnstilePayload {
  success?: boolean;
  "error-codes"?: string[];
}

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const verifyTurnstileToken = async (
  token: string,
  remote_ip?: string,
): Promise<ITurnstileVerifyResult> => {
  const secret_key = process.env.TURNSTILE_SECRET_KEY;

  if (!secret_key) {
    return {
      is_valid: false,
      error_codes: ["missing-secret"],
    };
  }

  const body = new URLSearchParams();
  body.set("secret", secret_key);
  body.set("response", token);

  if (remote_ip) {
    body.set("remoteip", remote_ip);
  }

  const response = await fetch(TURNSTILE_VERIFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!response.ok) {
    return {
      is_valid: false,
      error_codes: ["turnstile-unavailable"],
    };
  }

  const payload = (await response.json()) as ITurnstilePayload;

  return {
    is_valid: payload.success === true,
    error_codes: payload["error-codes"] ?? [],
  };
};
