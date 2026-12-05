# Public landing page integration

The public page at `/` adapts the approved Figma Make landing design into the original React frontend. It reuses the design's header, hero, previews, capabilities, workforce allocation tabs, project monitoring, documentation, workflow, roles, about, FAQ, final call to action, and footer. Preview data is visibly labeled as fictional. The design prototype's simulated authentication is excluded.

## Routes

- On local and preview hosts, `/` is the public landing page. `/client/login` remains the original Client Access sign-in form.
- On `10buildline.site` and `www.10buildline.site`, `/` is the public landing page and `/client/login` is the client sign-in form. Client sign-out and unauthenticated client deep links now lead to `/client/login` so they cannot land on a marketing page when authentication is required.
- The administrator and staff host roots, sign-in forms, activation URL, protected workspace URLs, and role checks retain their existing behavior.
- All public Client Access links use `/client/login`. No backend route, database schema, API, session, or password recovery implementation was changed.

## Landing navigation and motion

The public page uses Lenis for smooth scrolling and keeps the Home, Features, How It Works, About, and FAQ items as real anchor links. Each destination lands below the sticky header, updates the URL hash, and follows browser Back/Forward history. The active underline moves with the visible section, using the supplied navigation screenshot and RubberSegment motion prompt as interaction references. The radio-group component itself was not copied into the navigation because these items are links to page locations. The mobile menu closes before its destination scrolls. Reduced-motion preferences make section jumps immediate. The original dashboard scrolling is unaffected.

## Local run

Install frontend packages with `pnpm install --ignore-workspace --frozen-lockfile` and backend packages with `npm ci` inside `Thesis-Backend`. Configure the backend using its `.env.example` and use a local or authorized test database. Run `node scripts/dev.mjs` from the frontend project directory. The frontend serves `http://localhost:8443/` and the API uses the backend's configured port. For design-only preview, run `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 8443`.

The local browser check can run against port 8443 with `node --test tests/landing-browser.mjs`. It checks section positions, active navigation, browser history, mobile menu, reduced motion, direct links, FAQ and allocation tabs, Client Access routing, images, and horizontal overflow from 320 to 1440 pixels. The client role smoke check uses an isolated PGlite database: `node --experimental-strip-types tests/ui-smoke.mjs f.uy`.
