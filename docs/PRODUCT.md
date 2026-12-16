# Product specification — AllTools v1

## Scope and routes
Brand: AllTools by Formen. Domain: alltools.formen.cc. Slogan: “Your files. Your device. Your tools.” Free forever, no real ads, no accounts. English only at launch, localization-ready; no empty language selector. Desktop Chrome, Edge, Firefox and Safari prioritized; narrow layouts should remain usable. Normal website, not a PWA.

Routes: `/`, `/image/convert`, `/image/resize`, `/about`, `/privacy`, custom catch-all 404. Home immediately exposes both tools. About describes project and open source; Privacy explains local processing separately from normal hosting requests. Fake ads on all non-tool pages only. Three distinct ads appear on the homepage from a pool of at least ten; selections change on reload and public navigation, with no consecutive identical homepage selection or timed rotation. No public format compatibility page; show support within tools. No visible version number (GitHub/releases/package metadata only). No other tools, guestbook, visitor counter, webring, mascot, easter eggs, dial-up sound or custom cursor. Classic Internet Light is the only appearance. Show the AllTools.exe loading screen only during actual initial loading and meaningful tool initialization; dismiss as soon as ready without invented progress or delays.

## Shared workspace
- Choose one/many files, drag/drop, paste images (Ctrl/Cmd+V), add/remove/select files and clear workspace. Inspect actual format, thumbnail, dimensions, bytes, transparency and available metadata. Validate before processing. Show file status.
- Global batch settings plus per-image overrides, with clear inheritance/reset. Basic mode default, Advanced exposes extra controls; switching mode preserves settings. Remember non-sensitive settings locally, never metadata consent.
- Only start real conversion or resize after explicit Convert/Resize (not automatically on setting changes). Lightweight input inspection/dimension calculations allowed. Support reset to defaults.
- Process batches using conservative resource-aware concurrency; no fixed commercial caps. Cancel, keep completed outputs, continue after individual failure, retry failed or selected files. Real progress when measurable, otherwise indeterminate. Per-file error explanations and alternate supported formats.
- Genuine before/after slider with draggable divider, keyboard support, zoom, pan, reset, checkerboard for alpha. Use actual result bytes; fit images consistently without distortion, show different sizes/aspects accurately. Compare input/output dimensions, file sizes, percentage smaller/larger. Show technical metadata locally.
- Keep work after download. Warn before clearing/replacing, leaving when work would be discarded, refresh or close via browser beforeunload where supported. Release resources when files removed or workspace cleared. No persistent file storage.

## Formats and animation
First implement and test JPEG/JPG, PNG, WebP, BMP. Then evaluate AVIF, static GIF, TIFF, HEIC/HEIF, ICO, SVG input and JPEG XL. Target import and export for common formats and feasible advanced formats; HEIC/HEIF/JXL export conditional on reliable local codecs. SVG input can rasterize safely; no fake raster-to-vector conversion. Detect formats from bytes and actual capabilities; unsupported combinations must not be selectable and must explain limitations and alternatives. Never mislabel output. Test actual encoded bytes.

Static images only. On animated GIF and equivalent supported animated formats (APNG, WebP etc.), ask explicitly to extract first displayed frame; cancel/remove if declined. No silent frame loss. If animation detection is unreliable, fail safely or explain limitation without claiming full support. For multipage TIFF and multi-image ICO, ask before discarding pages/variants; otherwise reject unsupported files.

## Converter
Basic: file queue, output format, Convert and results/downloads. Advanced: quality (default highest supported), lossless where applicable, optional max file size, alpha/background handling, per-image overrides and technical data. Only offer applicable options. Preserve alpha when possible; for opaque output explain loss and allow choosing a background (white initial choice). Highest lossy quality is not lossless. Converter must not silently resize.

## Resizer
Basic/Advanced shared workflow; output format defaults to source when encoding supported, otherwise explicitly ask for alternative. Quality and max size available where applicable.
- Pixels: width/height, aspect ratio lock on by default, auto-calculate corresponding dimension; independent dimensions when unlocked.
- Percentage: custom positive values and 25/50/75/100/150/200% shortcuts, calculated independently for each input in a batch.
- Presets: HD 1280×720, Full HD 1920×1080, 4K 3840×2160, square 1080×1080, portrait 1080×1350, vertical 1080×1920, common desktop/mobile wallpaper, profile picture and social media sizes. Verify platform-specific claims; allow creating, editing, naming and deleting local custom presets.
- Fit: preserve ratio within bounds, no padding. Fill/Crop: preserve ratio and crop to exact size (center default). Stretch: independent scale to exact dimensions. Padding: preserve ratio, fill remaining area with chosen color or alpha. Explain these modes. Define pixel rounding consistently.
- Rotate 90° CW/CCW or 180° and flip horizontal/vertical; normalize EXIF orientation once before transforms. Clearly preview resulting dimensions. Use high-quality resampling; no claim to recover missing detail.
- Optional “Do not enlarge smaller images.” Explain conflicts with exact-size modes; never silently upscale when enabled. Reject invalid/unsafe sizes.

## Maximum output size (both tools)
Optional positive KB/MB target, use documented decimal units (1 KB=1000 bytes, 1 MB=1000000 bytes). Seek the highest attainable quality within cap using actual encoded byte sizes, bounded attempts and cancellation. Do not assume quality/size monotonicity. For lossless use valid lossless optimizations only. Never silently change format, dimensions or introduce lossy encoding. If impossible, explain and offer best valid result with actual size; user explicitly accepts if oversized. No guarantee that every target is achievable.

## Metadata (both tools)
Always ask before each processing run, even in Basic mode; no remembered consent. Show available EXIF/GPS/camera/date/orientation data. Offer Remove all supported metadata; Remove location only (only if verified possible); Preserve where supported. Show absence of detected metadata honestly, explain unsupported preservation/removal before proceeding, allow cancel. Batch decision plus per-image override where applicable. Distinguish private/descriptive metadata from structural/color profile information; document what remains. Correct transformed dimensions/orientation and avoid stale thumbnails/metadata. Do not claim removal/preservation without verification.

## Exact downloads
One selected successful result, even from a bigger batch:
- Converter: `{originalStem}_AllTools-converted.{actualExtension}`
- Resizer: `{originalStem}_AllTools-resized.{actualExtension}`
Two or more selected successful results: `AllTools-Formen.zip`. Inside ZIP each file is `{originalStem}.{actualExtension}`, no AllTools suffix and no directories. Resolve collisions deterministically as `photo.jpg`, `photo (2).jpg`, `photo (3).jpg`; sanitize paths and unsafe names. Exclude failures/cancelled files. Offer individual, selected and all-successful downloads. Preserve original stem across tool transfers; avoid stacking generated suffixes. Pasted unnamed files receive a sensible deterministic fallback name. Downloads do not clear workspace.

## Transfers
Send selected or all successful outputs to the other tool in memory, no upload/download/reselect. Ask Keep previous workspace / Clear previous workspace / Cancel. If destination has files, ask Add / Replace / Cancel. Confirm before destructive actions and make transfer atomic; retain original name provenance and avoid redundant large buffers.

## Menus and keyboard
Working File/Edit/Options/Help menus in tools. Ctrl/Cmd+O choose files, Ctrl/Cmd+V paste, Ctrl/Cmd+Enter process, Ctrl/Cmd+Shift+S download, Escape close dialog or request cancel, Delete remove selected file, Ctrl/Cmd+0 reset preview zoom. Handle browser conflicts and text inputs; provide visible alternatives and Help documentation. Never fake an OS control or nonfunctional menu.

## Major expansion

The selected GitHub issues supersede the original two-tool scope. See [expansion status](EXPANSION.md) for implemented PDF routes, remaining work, dependency details and actual verification. No unsupported image or media codecs are enabled.
