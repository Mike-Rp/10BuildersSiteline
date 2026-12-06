# Dependency installation and Vercel builds

npm is the canonical package manager for both the frontend and Thesis-Backend. package.json declares npm 11.17.0, and .mise.toml installs that version alongside Node 22. Use npm to update dependencies and commit the matching package-lock.json. Do not generate a second frontend package-manager lockfile.

Vercel's existing configuration remains correct:

```sh
npm ci && npm --prefix Thesis-Backend ci --omit=dev
npm run build
```

The root package-lock.json was missing Lenis and Lucide after those dependencies were installed with pnpm. npm ci deliberately refuses an inconsistent manifest/lock pair. The simultaneous pnpm-lock.yaml also caused package-manager detection ambiguity. The fix regenerates the npm lockfile with lenis 1.3.30 and lucide-react 1.88.0, removes pnpm-lock.yaml, declares npm, and replaces the pnpm entry in .mise.toml. The backend manifest and lockfile already match and were left unchanged. No previously locked root npm package version was changed; npm also normalized optional bundled-package metadata.

Verification: the exact two-stage Vercel installation command completed successfully, followed by npm run build. Verification used Node 24.19.0 and npm 11.17.0 on Windows; the existing local toolchain declaration remains Node 22. Audit/deprecation warnings and nonblocking Vite configuration/bundle-size warnings remain. No unrelated dependency upgrades, audit fixes, application changes, migrations, or production deployment were performed.

Historical design/handoff briefs may still show pnpm commands. Use the npm commands above for current development and deployment.
