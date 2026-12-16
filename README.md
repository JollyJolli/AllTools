# AllTools by Formen

Free, open-source image tools with a late-1990s web look. **Your files. Your device. Your tools.** The site is a static React application. Images are processed in the browser; there is no processing server, account, analytics, tracking, or real advertising.

## Run locally

Requirements: Node.js 24 or a compatible current LTS release, npm.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. The release checks are `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and `npm run test:e2e`. Playwright tests use installed browser engines and a running dev server at `http://127.0.0.1:5173`.

## Tools and real format support

| Format   | Input                           | Output                   | Notes                                                                             |
| -------- | ------------------------------- | ------------------------ | --------------------------------------------------------------------------------- |
| JPEG/JPG | Browser decoder                 | Probed browser encoder   | Opaque; canvas output removes supported EXIF/GPS                                  |
| PNG      | Browser decoder                 | Probed browser encoder   | Alpha supported                                                                   |
| WebP     | Browser decoder                 | Probed browser encoder   | Runtime capability is checked before it appears as an output                      |
| BMP      | Browser decoder where available | Local 24-bit BMP encoder | Opaque output                                                                     |
| GIF      | Browser decoder where available | No                       | Choose another output format; animated files require explicit first-frame consent |

Other formats (including AVIF, TIFF, HEIC/HEIF, ICO, SVG, and JPEG XL) are unavailable. The site does not promise that every browser decodes every input. Unknown and corrupt files fail with an explanation. The encoder's returned signature is verified before a result is shown.

The converter changes format without resizing. The resizer supports pixel, percentage and preset sizing, fit/crop/stretch/pad, rotations, flips and no-enlarge protection. Both tools have a file queue, explicit processing, metadata confirmation on every run, batch results, cancellation between files, a visual comparator, exact single-file and ZIP download names, and in-memory transfer. Quality and optional size targets apply where relevant. A target that cannot be met is explicitly marked and requires acceptance before download.

### Current limits

- Canvas/browser encoding cannot preserve EXIF or remove GPS alone. The metadata dialog offers verified removal of supported descriptive metadata only. Browser-managed color/structural information may remain.
- Processing is sequential and uses an OffscreenCanvas worker for native formats when the browser supports it, with a main-thread fallback and main-thread BMP encoder. Worker cancellation terminates the worker; main-thread browser encoding remains cooperative.
- The comparator supports dragging, keyboard adjustment, zoom and Alt+drag panning. A dedicated pan tool and automated pan assertions remain to be added.
- Advanced codecs, multipage formats, and safe SVG rasterization are deliberately unavailable.
- Unknown SPA routes show a custom page but static hosting may return HTTP 200 for them. Missing asset paths are excluded from the fallback rewrite.
- Browser support is recorded in [the implementation log](docs/IMPLEMENTATION.md), without claiming full Safari coverage from WebKit alone.
- In headless Firefox, Playwright did not emit a download event for a single WebP result; its actual result Blob signature was verified. Manual Firefox WebP download behavior still needs confirmation.

## Appearance and public pages

AllTools uses only the Classic Internet light appearance, even on a dark operating system. Public pages show three distinct fictional ads selected from ten original designs; they change on refresh and navigation and open only an in-app joke dialog. Tools and the AllTools.exe loading screen never show ads. The loading screen appears only while the application or tool capabilities actually initialize. Font Awesome Free interface icons are bundled locally.

## Privacy

File bytes, thumbnails, results, filenames and metadata stay in volatile application memory. The app persists only settings and named custom presets in local storage. Ordinary requests for static site files reach the host and may be logged by the host. See the in-app Privacy page.

## Project map

- `src/core.ts` — detection, inspection, image processing, dimensions, metadata summary and filenames.
- `src/main.tsx` — routes, public pages, retro interface, workspaces, transfers and downloads.
- `src/style.css` — retro light-only design and responsive layout.
- `public/` — self-hosted badge, icons and static site resources.
- `tests/` — unit and actual browser tests.
- `docs/` — product, design, engineering and implementation specifications.

See [architecture and extension guide](docs/ARCHITECTURE.md) for the processing path and how to add tools, codecs, ads and locales.

## Deploy to Vercel

Connect this repository to a Vercel project, use the Vite preset and `npm run build`, and publish `dist`. `vercel.json` supplies SPA route fallback and security headers. Before connecting `alltools.formen.cc`, verify current Vercel plan eligibility, hosting limits, static route behavior and DNS records in the account. This repository does not deploy or change DNS by itself.

Vercel's [Hobby plan documentation](https://vercel.com/docs/plans/hobby) says the free plan is for non-commercial personal use, and its [limits page](https://vercel.com/docs/limits) lists current quotas. The app itself uses no image-processing server, but hosting traffic is still subject to the selected plan.

Apache-2.0 licensed; see [LICENSE](LICENSE). Contributions are welcome under [CONTRIBUTING.md](CONTRIBUTING.md).

## Major expansion

The selected GitHub issues supersede the original two-tool scope. See [expansion status](docs/EXPANSION.md) for implemented PDF routes, remaining work, dependency details and actual verification. No unsupported image or media codecs are enabled.

PDF tools now include images to PDF, PDF to PNG/JPEG, merge, split (individual pages or groups), rotate, reorder with thumbnails and keyboard/drag controls, and extract. PDF.js and its worker load locally on demand. See the expansion status for coverage and font/codec limitations.
