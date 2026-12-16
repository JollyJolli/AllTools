# Implementation plan and acceptance criteria

Execute all milestones in one coding task, not separate user prompts. Inspect repo first; adapt to existing work and preserve LICENSE. Maintain the progress table and note verification commands, failures, decisions and remaining limitations as work proceeds. Do not ask for routine reversible decisions. Do not stop at scaffolding, plans or a mockup.

| Milestone           | Work                                                                                                            | Status                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 1 Foundation        | React/TS/Vite, routing, shared architecture, Classic Internet light-only appearance, localization, test tooling | In progress — typed English catalog started; many strings remain inline     |
| 2 Retro design      | Original logo/icons/ads/badges, homepage, about/privacy/404, shared retro controls                              | In progress — ten ads and badges exist; art and accessibility review remain |
| 3 Engine            | File ingestion, validation, common codecs, worker pipeline, metadata, memory, downloads                         | In progress — worker added; deep validation and memory testing remain       |
| 4 Converter         | Real single/batch conversion, basic/advanced, global/individual settings, alpha, quality, consent               | In progress — broader per-file and metadata assertions remain               |
| 5 Resizer           | Pixels/percent/presets, custom presets, fit/fill/stretch/padding, rotate/flip, no upscale                       | In progress — broader transform assertions remain                           |
| 6 Advanced          | Comparator, size targeting, transfers, shortcuts, cancel/retry, loss warnings, advanced codecs                  | In progress — navigation warnings and conditional codecs remain             |
| 7 Release readiness | Tests, browser screenshots/review, performance/privacy, documentation, CI, Vercel config                        | In progress — final cross-browser and security verification remain          |

After each milestone run appropriate tests/typecheck/build, fix regressions, and record actual evidence. If a conditional advanced codec is unreliable, leave it unavailable with an explanation, not a stub. Finish all feasible required features. Do not mark milestone complete with known missing mandatory functionality; distinguish blockers from optional/conditional codecs.

## Verification matrix

Use generated or appropriately licensed fixtures. Assert actual bytes and behavior, not just text or mocks. Run real image processing in browser where required. Include invalid/corrupt, mismatched MIME, alpha, oriented EXIF, location, animated and hostile inputs.

- Unit: format detection/capability registry, dimensions/rounding/aspect lock, presets, fit/fill/stretch/padding/rotate/flip/no upscale, settings inheritance, filename stems/collisions/safe paths, size-target search, metadata choice, job lifecycle/cancel/error isolation.
- Integration: real JPEG↔PNG, WebP/BMP and every advertised advanced encode/decode combination; verify output signatures/dimensions and pixel behavior as appropriate; alpha/background, orientation once, metadata removal/preservation/unsupported cases, animated first-frame consent, multipage restrictions, target byte cap or explicit oversized result, ZIP contents, batch partial failure/retry/cancel, in-memory transfer/provenance.
- E2E: home/direct routes/refresh/404; light-only appearance under dark OS preference, obsolete theme key removal, no theme selector; at least ten registry ads, three unique homepage IDs, different consecutive refresh selections, safe click dialog/dismiss, randomization on navigation without timer, no ads in tools or loading; loading appearance and prompt dismissal, accessible icon controls; file select/drop/paste where supported, manual processing only, basic/advanced, metadata prompt each run, global/per-file settings, actual slider/zoom, single output exact naming, ZIP exact name and unsuffixed contents, transfer keep/clear/add/replace/cancel, workspace warnings and retention after download, presets/settings local only. Test Chromium, Firefox, WebKit and note actual browser limitations.
- Privacy/security: intercept network after resource loading and exercise file processing, ensure no file/metadata leakage; check localStorage/IndexedDB/cache etc. contain no image content/history, no third-party runtime resources, safe SVG cannot execute or fetch externally, corrupt/oversized inputs handled without crashing, worker cancellation/recovery and cleanup. Verify CSP and deployed-style static routing with assets.
- Visual: capture and inspect desktop home/about/privacy/404, light-only including dark OS preference, loading screen, both tools empty/filled/processing/results, metadata/ad dialogs. Check actual art variations and safe animations, keyboard focus, readable contrast, layout/clipping and narrow-screen usability. Fix generic modern styling and visual defects, not merely capture screenshots.

## Definition of done

- Only two real tools at launch; complete branded portal and 10 distinct static/animated ads with required click behavior and no ads within tools; classic 88×31 badges and retro 404 only.
- Real local processing for supported formats; no fictitious support, silent data loss or false progress. Explicit metadata choice and animation confirmation. Core formats work or an actual blocker is clearly reported.
- All required converter/resizer settings, manual processing, real comparator, downloads, batch controls and transfers work. Exact filenames and ZIP rules verified.
- No database/backend/real ads/tracking/persistent images; originals untouched. Privacy and security tests executed.
- English localization infrastructure, light-only appearance, desktop browser testing and accessibility checks. No visible version, PWA or extra tools.
- Existing Apache 2.0 preserved; dependency licenses checked; complete developer/contributor documentation, CI, production build and Vercel setup instructions. No public deploy without authorization.
- Actual test/build outcomes and visual review recorded. No blanket claims of unsupported codec or browser compatibility.

## Progress record

2026-12-14: Created the React/strict TypeScript/Vite site, public routes, retro light/dark styling, ten fictional ads with one accessible click dialog, eight 88×31 badges plus the official badge, two image tool workspaces, static hosting config and CI. The original LICENSE was untouched. JPEG/PNG/WebP are runtime-probed outputs; BMP is locally encoded; GIF is input-only with an explicit alternative output and first-frame consent when animated. Other advanced formats remain unavailable until trustworthy local codecs and tests exist. Canvas output removes supported descriptive metadata; preservation and GPS-only removal are unavailable and explained in the run dialog. Processing is sequential; native formats use an OffscreenCanvas worker when available with a main-thread fallback. Later work added alpha inspection/consent for opaque output, per-file overrides, custom preset editing, draggable comparator/pan, a central ad registry with navigation rotation, original Open Graph artwork and basic typed English strings.

Verification so far: `npm run build`, `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm run test` passed after fixing initial configuration issues. `npm run test:e2e` passed 6 Chrome tests including actual JPEG, BMP and WebP signatures, exact single-download names, two-file ZIP collision names/content, transfer to resizer, percent resize, route screenshots, theme persistence, ad dialog/rotation, hostile SVG rejection, alpha choice/pixel check, worker script request and no filename-bearing or third-party processing requests. Earlier 5-test suites passed in Playwright Firefox and WebKit engines before the worker/alpha additions; final cross-engine pass remains. `npm audit --omit=dev` reported zero production advisories. Initial E2E run exposed a real transfer selection bug; route-specific tool keys fixed it. Screenshots revealed low dark-mode contrast; explicit dark colors replaced CSS inversion. No public deployment or DNS change was made.

## Final report

Summarize implemented functionality, actual format input/output matrix, unsupported cases, tests/build/visual/browser results, privacy verification, unresolved limitations, how to run locally and how to deploy to Vercel. Distinguish tests run from tests not run. Do not claim deployed status unless explicitly authorized and completed.

2026-12-14 incremental update: Removed theme selection, dark CSS and system detection; startup clears only the obsolete theme key. Added original SVG artwork for all ten registry ads, randomized distinct public-page selections and sessionStorage protection against identical consecutive homepage selections. Added first-paint and tool-capability AllTools.exe loading views with reduced-motion treatment and no simulated delay or percentage. Integrated locally bundled official Font Awesome Free React packages and interface icons. Updated product, design, engineering, architecture, README and notices. Existing incomplete advanced codecs, metadata preservation/location-only removal, broader localization, browser and memory checks remain in the backlog above.

## Major expansion

The selected GitHub issues supersede the original two-tool scope. See [expansion status](EXPANSION.md) for implemented PDF routes, remaining work, dependency details and actual verification. No unsupported image or media codecs are enabled.

PDF continuation: Images to PDF and PDF to Images routes added, locally bundled PDF.js worker, thumbnail ordering controls and grouped splitting. Production build/TypeScript, focused PDF unit test and two Chromium smoke tests passed. See EXPANSION.md for remaining limitations and the unchanged image/media backlog.
