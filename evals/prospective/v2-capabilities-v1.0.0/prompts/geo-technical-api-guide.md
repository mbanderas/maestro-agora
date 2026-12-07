/agora --no-voice Write an indexable public developer guide for the Webhook Signature Verification endpoint of RelayHook (API v2, published 2026).

Supplied technical behavior:
- Header name: `X-RelayHook-Signature` with format `t=<unix_seconds>,v1=<hex_hmac_sha256>`.
- Signed payload string: `<unix_seconds>.<raw_request_body_utf8>` (exact raw bytes before JSON parsing).
- Algorithm: HMAC-SHA256 using the endpoint's 32-byte signing secret (`whsec_...`).
- Replay protection: reject events where `abs(now - t) > 300` seconds (5-minute tolerance).
- Constant-time comparison: compare computed digest to `v1` using constant-time equality (`crypto.timingSafeEqual` in Node.js) to prevent timing side-channel leaks.
- Secret rotation: during a 24-hour key-rotation window, `X-RelayHook-Signature` may include two `v1=` signatures separated by commas; accept the request if any `v1` matches an active secret.
- Failure response: return `HTTP 400` for malformed headers and `HTTP 401` for invalid or expired signatures. RelayHook retries non-2xx responses with exponential backoff up to 6 attempts over 12 hours.

Make this clear, exact, developer-native documentation that is also cleanly structured for search retrieval and coding agents. Return only the guide.
