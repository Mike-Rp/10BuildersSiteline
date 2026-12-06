# Editorial landing redesign and Client Access

The public landing page uses the original approved company symbol, a restrained two-column hero, architectural photography, open feature rows, reduced corner radii, and a blue/white palette. Existing allocation, monitoring, document, workflow, roles, About, FAQ, CTA, and footer content remains available. Public styles are confined to `.public-landing`.

The interactive demo has Overview, Projects, Workforce, Schedule, Documents, and Notifications screens. Visitors can select fictional projects, inspect phase progress, search/filter personnel, preview assignments, expand schedules, read sample documents, mark notifications read, and reset state. It uses only component memory and local fictional data; it imports no API, Supabase, authentication, or production record services.

All public Client Access links open the same native modal over the landing. The existing LoginPage submission, validation, lockout, device-session conflict, and successful redirect logic are reused. The modal adds visible field labels, Lucide icons, password visibility, focus management, scroll locking, Escape/backdrop dismissal, and dismissal protection during requests. `/client/login` stays available as the standalone fallback; `/client/activate` retains its existing verification process and Back to Sign In action. No backend, database, schema, permissions, or protected dashboard files were redesigned.

Modified files:
- `src/App.tsx`: pass the original sign-in callback to the landing.
- `src/LoginPage.tsx`: optional floating presentation, Lucide icons, associated labels, loading reporting.
- `src/ClientActivationPage.tsx`, `src/ClientOwnedActivation.tsx`: explicit return-link labels.
- `src/landing/LandingPage.tsx`: reusable authentication dialog, scroll and dismissal lifecycle.
- `src/landing/components/Hero.tsx`, `Logo.tsx`, `Capabilities.tsx`, `ProductPreview.tsx`, `ui.tsx`: editorial composition, approved identity, functional demo, fewer heading labels.
- `src/landing/data/demo.ts`: isolated fictional demo content.
- `src/landing/editorial.css`, `client-auth.css`: responsive scoped styles.
- `tests/device-login-ui.test.mjs`, `landing-browser.mjs`: retain standalone route and test modal entry.
- `tests/client-access-modal-browser.mjs`, `editorial-demo-browser.mjs`: browser interaction checks.

Verification: production build passes; eight focused login, device-session and domain tests pass; modal browser test passes; landing navigation/FAQ/allocation browser test passes; demo browser check passes at 320, 375, 390, 768, 1024, 1440 and 1920px without horizontal overflow. Desktop and mobile screenshots reviewed. Type-check still reports existing errors in App.tsx, OfficeInquiryWorkflow.tsx, ProjectInquiries.tsx, and ProjectPhaseSchedule.tsx; no errors reported in the new landing/demo files. The build retains its existing large-chunk warning. Live production credentials were not used; authentication request loading/error was verified with a browser-only intercepted failure. End-to-end successful login against a live authorized backend was not repeated in this pass.

Run `node scripts/dev.mjs` with the configured local/test backend, or build with `npm run build` then use `npm run preview -- --host 127.0.0.1 --port 8443` for a frontend preview. Nothing is automatically deployed.
