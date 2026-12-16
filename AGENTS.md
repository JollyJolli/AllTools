# AGENTS.md — AllTools by Formen

## Project
AllTools is a free, open-source, browser-only utility website at https://alltools.formen.cc, repository https://github.com/JollyJolli/AllTools. Preserve the existing Apache-2.0 LICENSE. React + strict TypeScript + Vite; static hosting on Vercel. The major expansion authorizes image, PDF, audio and video tools specified in the selected issues; see docs/EXPANSION.md for actual implementation status.

## Source of truth
Read the following specifications before implementing a feature; read all four for the initial build:
- `docs/PRODUCT.md`: user-facing scope and exact behavior.
- `docs/DESIGN.md`: brand, visual design, copy, fictional ads.
- `docs/ENGINEERING.md`: architecture, security and deployment.
- `docs/IMPLEMENTATION.md`: milestones and acceptance tests. Maintain its progress record as work proceeds.
These are requirements, not examples to discard. If requirements conflict, prioritize privacy, safety, and explicit product behavior. Document consequential deviations rather than silently changing the specification.

## Permanent rules
- Process all user files on-device. No image uploads, backend processing, database, accounts, tracking, analytics, real ads, subscriptions, automatic branding watermarks or artificial commercial limits.
- Keep source files and outputs in volatile application memory only; never persist files, thumbnails, filenames, metadata or job history. Never modify originals. Persist only non-sensitive preferences.
- No fictional advertisements inside any real tool. Public-facing content and ads must never reference AI. No mascot, Easter eggs or fabricated project statistics outside the obviously fictional ad concept.
- Preserve the authentic late-1990s aesthetic; tools are clean retro desktop-style workspaces, not generic modern dashboards.
- Classic Internet Light is the only appearance. No dark/system theme selector or detection. Bundle Font Awesome Free interface icons locally and preserve original decorative pixel art.
- Show three distinct fictional homepage ads from at least ten designs, randomize on reload and public navigation without timed rotation, and exclude ads from tools and loading.
- Show AllTools.exe loading only during actual application or tool initialization; do not invent progress or delay dismissal.
- Never fake codec support, results, download buttons, progress, metadata handling, tests or browser compatibility. Never silently flatten animation, change dimensions/format or discard metadata. Ask for metadata choice every processing run; ask before extracting an animated image's first frame.
- Follow exact download names and ZIP behavior in PRODUCT.md.
- No public deployment, DNS changes, external account changes, or destructive Git operations without explicit authorization. Preserve existing work and license. No secrets in the repo.

## Working conventions
Inspect the repository first. Use a single coherent implementation, small typed modules, accessible components and reusable tool/codec registries. Choose stable maintained dependencies with verified capabilities and compatible licenses; commit the lockfile. Avoid needless frameworks, stubs, abstractions and duplicated code. All visible controls must work.

For substantial tasks, maintain milestones, verification evidence and limitations in IMPLEMENTATION.md. Carry work through implementation, tests, browser inspection and bug fixes; do not stop after planning. Work independently on reversible decisions. If blocked by a missing capability, complete unaffected work, disable unsupported features honestly and report the blocker.

Use the existing package manager if present; otherwise npm. Establish scripts `dev`, `build`, `lint`, `format:check`, `typecheck`, `test`, `test:e2e`. Before completion run these checks as applicable and report actual outcomes. Keep strict typing and meaningful assertions enabled. Update developer docs when behavior or architecture changes.
