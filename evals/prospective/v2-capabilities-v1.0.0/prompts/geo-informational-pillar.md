/agora --no-voice Write an indexable public guide (500 to 650 words) titled "How HTTP Idempotency Keys Prevent Duplicate Charges in Payment APIs" for backend engineers and technical founders.

Supplied technical facts:
- Problem: when a mobile client or checkout server times out waiting for a payment gateway response, retrying the same POST `/v1/charges` request without an idempotency key can charge the customer's card twice.
- Mechanism: the client generates a unique UUID v4 per checkout attempt and sends it in the `Idempotency-Key` request header. The server stores a tuple of `(merchant_id, idempotency_key, request_payload_hash, response_status, response_body)` in an atomic database transaction before calling the card processor.
- Replay behavior: if the same key arrives again with an identical payload hash within the 24-hour retention window, the server returns the stored response without re-charging the card.
- Mismatch guard: if the same key arrives with a different amount or currency (payload hash mismatch), the server rejects the request with `HTTP 422 Unprocessable Entity` rather than replaying or charging.
- Concurrency edge case: if a retry arrives while the first request is still in flight, the server returns `HTTP 409 Conflict` with a `Retry-After: 2` header instead of launching a parallel processor call.
- Limit: keys expire after 24 hours; reusing a key after expiry starts a new charge.

Make the article genuinely clear and useful for engineers while ensuring it is SEO, AEO, GEO, and AI-agent ready (direct answer-first opening, semantic H2/H3 structure, self-contained sections with zero orphaned opening pronouns, and concrete edge cases). Return only the article.
