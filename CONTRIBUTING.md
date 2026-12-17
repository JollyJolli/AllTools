# Contributing to AllTools

Start with [AGENTS.md](AGENTS.md) and the [product](docs/PRODUCT.md),
[design](docs/DESIGN.md), [engineering](docs/ENGINEERING.md), and
[implementation](docs/IMPLEMENTATION.md) specs. The
[architecture guide](docs/ARCHITECTURE.md) maps the tools, codecs, ads, and
locale catalog to the source files.

## Run and verify a clean checkout

Use Node.js 24, the version used by [CI](.github/workflows/ci.yml), and npm.
From the repository root:

```sh
npm ci
npm run dev
```

Open the URL Vite prints. To reproduce the CI checks, stop that dev server
first; the Playwright suite starts its own on port 5173. On Linux CI, install
Chromium with `--with-deps` if the host libraries are not present.

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
CI=1 npm run test:e2e
```

`CI=1` selects Playwright's bundled Chromium rather than the locally
installed Chrome channel (use `$env:CI = '1'` before the test in PowerShell).
Tests use local generated fixtures. Run relevant engine tests when claiming
Firefox or WebKit support; a Chromium pass alone is not cross-browser evidence.

## Send one focused change

1. Fork the repository and branch from the current default branch.
2. Make the smallest change that addresses the issue. Add a regression test
   for changed behavior, or verify links and examples for a docs-only change.
3. Open a PR against the upstream default branch. Link the issue, summarize
   what a user can now do, and list the commands and browsers actually
   checked. Mention skipped checks and any known limitations. For visual
   changes, attach desktop and narrow-screen evidence in Classic Internet
   Light; a dark system preference should not change the site's appearance.

## Work on a tool or format

- **Tool:** follow the [architecture guide](docs/ARCHITECTURE.md#adding-a-tool).
  Use the shared source/result flow and isolate workspace state; add coverage
  for keyboard access and confirmation before processing. Do not store or
  upload input files, thumbnails, names, metadata, or results. Keep tools
  free of advertising and preserve the Apache-2.0 license.
- **Codec:** follow the [format checklist](docs/ARCHITECTURE.md#adding-a-codec).
  Test a real fixture in the claimed browser: recognize by bytes, probe at
  runtime, and read the output signature and dimensions. Exercise alpha,
  metadata, or animation/multipage cases where relevant. Do not offer a
  format the runtime cannot encode, silently flatten animation, or infer
  support from a filename.
- **Other surfaces:** see the architecture guide for the public-only
  fictional ads and the locale catalog. Finish visible copy, errors, and
  accessible labels before making a locale selectable.

Update the relevant specs, the README, and the verification record if a
change affects capabilities or limitations. A contribution does not deploy
the site or change its DNS.
