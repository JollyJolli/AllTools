# Contributing

Read `AGENTS.md` and the four specification files in `docs/` before changing behavior. Keep image processing local, preserve the Apache-2.0 license, and avoid adding analytics, third-party runtime resources or file persistence.

Install with `npm ci`; run format, lint, typecheck, unit tests, production build and relevant Playwright tests before a pull request. Add actual byte-level browser tests when introducing a codec. Document capabilities and limitations in README and the implementation record. Keep controls keyboard-accessible and verify light/dark screenshots for visual changes.

To add a tool, create a route and isolated workspace state using the shared source/result model, and update the public directory and specifications. To add a codec, implement signature detection, a runtime encode/decode probe, byte verification, animation/multipage handling and metadata behavior before exposing it. Add fictional ads only to public routes; keep ten entries with the shared click dialog. New localizations should cover visible text, errors and accessibility labels before a language choice is offered.
