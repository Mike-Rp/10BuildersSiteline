# Client authentication 404 investigation

## Root cause and evidence

The redesigned modal calls the same App.signIn → api/client.login chain as the original page. Git diff against 39652ee showed no endpoint, payload, method or API base change. Client login remains POST /api/v1/auth/login with JSON email/password and the existing optional replace_session flag. Express mounts that handler in its original workspace router.

The local app was served using Vite preview (a built production bundle). Production bundles correctly use same-origin /api/v1, but Vite preview had no proxy and Express was not running on port 3000. POSTs therefore reached a static frontend server and returned 404. GET /api/v1/auth/client/activation-config returned 200 text/html (the SPA), not API JSON. This made activation configuration fail. The backend .env file was absent; the user will configure an authorized local/test database privately.

A separate pre-existing activation routing omission was confirmed: the frontend calls /auth/client/register/verify and the backend already imports completeOwnedActivation, but never mounted it. That route is now connected to the existing handler with the same rate limiter as registration start. Availability, verification, replay and account ownership restrictions remain in that handler.

## Fix

- vite.config.ts: forward /api in dev and preview to the configured backend; API_PROXY_TARGET can override the local target. VITE_API_URL remains supported. Production API-base behavior is unchanged. Ignore browser-test temporary files in the watcher.
- scripts/dev.mjs: --preview starts the real API alongside Vite preview. Build first, then node scripts/dev.mjs --preview. Normal node scripts/dev.mjs remains available for development.
- src/api/client.ts: explain unavailable authentication service/network errors, reject HTML responses instead of accepting an invalid activation configuration, and log only method/path/status in development. Credentials and response bodies are never logged. Existing invalid-credentials, inactive-account, activation and session responses still use the original handlers.
- Thesis-Backend/src/services/auth/routes.js: mount existing completion handler at the frontend's original verification URL.
- tests/auth-service-errors.test.mjs, tests/database-only.test.mjs: error and HTML-response regression coverage.
- tests/ui-smoke.mjs, tests/helpers/local-preview-auth.mjs: built-preview proxy → real Express → temporary Postgres integration coverage.

## Verification

Build passed. Ten focused API-base/data/auth-error tests passed. Client-owned activation UI validation and verified-success contract test passed. Real Express and isolated seeded Postgres client smoke test passed login, client pages, URL/history, restored sessions, cross-role restrictions and unauthorized-project checks. Built-preview browser integration passed real modal login, dashboard redirect and reload/session restoration; invalid credentials returned 401 and activation availability returned application/json. The restarted localhost:8443 now returns 200 application/json for activation availability via the real backend on port 3000.

The existing backend client-owned activation unit test fails before verification: its invitation fixture is rejected by the assigned-Office-PM rule. No security restriction was relaxed. Prior browser activation tests use intercepted responses and are not evidence of real account activation. Successful activation against the user's database awaits the authorized local/test .env configuration. No production records, credentials, schema, UI styling or dashboards were changed. No deployment or push was performed.

## Running locally

Configure Thesis-Backend/.env privately from Thesis-Backend/.env.example using an authorized local/test database and JWT secret. The running local supervisor watches that file and restarts the backend when it changes. Do not enable client-owned registration without its required existing migration and verification-service configuration. Earlier activation codes remain accessible even when the newer registration mode is disabled.

Use node scripts/dev.mjs for the full development stack, or build then node scripts/dev.mjs --preview for the full built-preview stack. Standalone vite preview serves only the frontend; it needs the backend separately. Never point tests at production data.
