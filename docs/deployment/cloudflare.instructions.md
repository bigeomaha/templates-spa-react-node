# Cloudflare Turnstile Activation Instructions

## Purpose

Activate adaptive captcha verification for Nexus Chat using Cloudflare Turnstile.

## Prerequisites

- Cloudflare account with Turnstile access
- Deployed frontend and backend environments configured with environment variables

## Steps

1. Create Turnstile widget in Cloudflare dashboard.
2. Record both values:
   - Site key
   - Secret key
3. Add environment variables:
   - Frontend: TURNSTILE_SITE_KEY
   - Backend: TURNSTILE_SECRET_KEY
4. Configure frontend widget render in Nexus chat input flow.
5. Send challenge token in chat request when captcha required.
6. Verify token server-side via Turnstile siteverify endpoint before provider calls.
7. Log sanitized telemetry event for challenge required/pass/fail.

## Adaptive Trigger Rules (OR logic)

Challenge is required if any condition is true:

- Burst traffic threshold exceeded
- Repeated identical prompts detected
- Known bot user-agent signature detected

## Validation checklist

- Invalid token returns structured CHALLENGE_INVALID error.
- Expired token returns CHALLENGE_INVALID with retry guidance.
- Valid token permits stream request.
- No raw token is persisted in database logs.

## Deployment notes

- Never commit keys.
- Keep keys in Railway environment settings.
- Rotate keys if exposed.

## Troubleshooting

- If verification endpoint times out, return retryable CHALLENGE_UNAVAILABLE.
- If Cloudflare hostname mismatch appears, confirm widget domain settings.
- If all checks fail unexpectedly, verify server clock skew and key pairing.
