# Architecture and extension guide

AllTools is a static React application. `src/main.tsx` owns two in-memory workspaces above the routes, so a transfer can navigate without uploading, downloading or reselecting a file. Each `Source` retains its original name stem, immutable `File`, object URL, inspected format/dimensions/metadata, per-file override and optional result. Removing or clearing a source revokes its object URLs.

The image path in `src/core.ts` is: inspect file size and signature → browser decode and dimension budget → inspect supported EXIF fields and alpha → ask for consent → render into canvas with transform → encode using a probed native encoder or local BMP writer → verify output signature → create result URL. Native output runs in `src/worker.ts` through OffscreenCanvas when available; incompatible worker implementations fall back to the main thread. BMP uses a local main-thread writer. The queue runs sequentially and isolates file errors. Sequential processing bounds simultaneous decoded canvases, but the browser can still run out of memory. Worker cancellation terminates the worker; main-thread cancellation is cooperative between files and encoding attempts.

Supported output formats are advertised only after a runtime encoder probe. `supports()` checks both returned Blob MIME and magic bytes. Browser decoder support is established when the file is actually loaded. GIF is input-only; animated input requires first-frame consent. SVG, multipage formats and advanced codecs are rejected. Canvas output cannot preserve EXIF or remove GPS alone, so the metadata dialog offers only removal of supported descriptive metadata and explains color/structural information limits. Metadata consent is never persisted.

Downloads use original stems and a distinct single/ZIP naming path. ZIP members use deterministic collision resolution and no directories. `save()` creates a temporary object URL only on explicit download. Only settings and custom presets are stored in localStorage. The obsolete theme key is removed at startup. The previous homepage ad IDs may be stored in sessionStorage; no personal information is stored there.

`vercel.json` sends a restrictive CSP. `style-src 'unsafe-inline'` is currently required for React's inline comparator split, zoom/pan and user-selected color styles; scripts remain `self` only. The SPA fallback excludes asset directories and file-like paths so a missing script, image or WASM path is not returned as HTML. Unknown client routes display the custom 404 UI but may be served with HTTP 200 by static hosting.

## Adding a tool

Add the route and public directory entry, then give the tool an in-memory workspace. Reuse `Source`, `Result`, `inspect`, `release` and download helpers. Add keyboard and metadata flows before exposing processing. Update all four specifications, README and browser tests.

## Adding a codec

Add a byte-signature detector and explicit runtime capability probe. Test real decoding and encoding in each advertised browser engine, output MIME/signature/dimensions, animation or multipage behavior, alpha, color and metadata handling. Do not select a codec based only on filename extension or a browser API's declared support. Document conditional availability and bundle/license impact.

## Adding an ad

The central ten-entry registry is `src/ads.ts`; `Ad` in `src/main.tsx` renders original artwork from `src/AdArt.tsx` and the shared dialog. Keep ads only on non-tool pages. Update accessible copy, enabled/animation flags and sizes; verify reduced motion and screenshots. No ad may make network requests or imitate a security alert or real download.

## Adding a locale

English strings begin in `src/locales/en.ts` and use typed `t()` keys. Before offering another language, move the remaining inline interface, error, ad and accessibility strings to the locale catalog, add number formatting, and test long labels. There is intentionally no visible language selector yet.

The first-paint loading UI is in `index.html` with local `public/loading.css` and `public/loading.js`. React displays the same screen while native output capabilities are probed, then dismisses it without a timer. `src/Icon.tsx` bundles individually imported Font Awesome Free icons. All styling uses the Classic Internet light palette.
