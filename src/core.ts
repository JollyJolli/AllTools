export type Format = 'jpeg' | 'png' | 'webp' | 'bmp' | 'gif';
export type OutputFormat = Exclude<Format, 'gif'>;
export type Mode = 'convert' | 'resize';
export type Metadata = { present: boolean; gps: boolean; summary: string[] };
export type Source = {
  id: string;
  file: File;
  stem: string;
  format: Format;
  width: number;
  height: number;
  animated: boolean;
  metadata: Metadata;
  transparency: 'yes' | 'no' | 'unknown';
  url: string;
  override?: Partial<Settings>;
  status: 'ready' | 'working' | 'done' | 'error' | 'cancelled';
  error?: string;
  result?: Result;
};
export type Result = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  format: OutputFormat;
  bytes: number;
  oversized: boolean;
};
export type Settings = {
  format: OutputFormat | 'source';
  quality: number;
  width: number;
  height: number;
  percent: number;
  sizeMode: 'pixels' | 'percent' | 'preset';
  fit: 'fit' | 'fill' | 'stretch' | 'pad';
  lock: boolean;
  noEnlarge: boolean;
  rotate: 0 | 90 | 180 | 270;
  flipX: boolean;
  flipY: boolean;
  background: string;
  targetKB: number;
  preset: string;
};
export const defaults: Settings = {
  format: 'source',
  quality: 1,
  width: 1280,
  height: 720,
  percent: 100,
  sizeMode: 'pixels',
  fit: 'fit',
  lock: true,
  noEnlarge: false,
  rotate: 0,
  flipX: false,
  flipY: false,
  background: '#ffffff',
  targetKB: 0,
  preset: 'HD',
};
export const presets: Record<string, [number, number]> = {
  HD: [1280, 720],
  'Full HD': [1920, 1080],
  '4K': [3840, 2160],
  Square: [1080, 1080],
  Portrait: [1080, 1350],
  Vertical: [1080, 1920],
  'Desktop wallpaper': [1920, 1080],
  'Mobile wallpaper': [1080, 1920],
  'Profile picture': [512, 512],
  'Social post': [1080, 1080],
};
export const extension = (f: OutputFormat) => (f === 'jpeg' ? 'jpg' : f);
export const mime = (f: OutputFormat) => `image/${f}`;
export function detect(b: Uint8Array): Format | null {
  if (b.length < 16) return null;
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) return 'jpeg';
  if (b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71) return 'png';
  if (
    String.fromCharCode(...b.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...b.slice(8, 12)) === 'WEBP'
  )
    return 'webp';
  if (b[0] === 66 && b[1] === 77) return 'bmp';
  if (String.fromCharCode(...b.slice(0, 3)) === 'GIF') return 'gif';
  return null;
}
export function animated(b: Uint8Array, format: Format): boolean {
  if (format === 'gif') {
    let p = 13,
      frames = 0;
    if (b[10] & 0x80) p += 3 * (1 << ((b[10] & 7) + 1));
    while (p < b.length) {
      const marker = b[p++];
      if (marker === 0x3b) return frames > 1;
      if (marker === 0x21) p++;
      else if (marker === 0x2c) {
        frames++;
        if (frames > 1) return true;
        if (p + 9 > b.length) return true;
        const flags = b[p + 8];
        p += 9;
        if (flags & 0x80) p += 3 * (1 << ((flags & 7) + 1));
        p++;
      } else return true;
      while (p < b.length) {
        const len = b[p++];
        if (len === 0) break;
        p += len;
      }
    }
    return true;
  }
  if (format === 'png') return findBytes(b, 'acTL');
  if (format === 'webp') return findBytes(b, 'ANIM');
  return false;
}
function findBytes(b: Uint8Array, text: string) {
  const seq = [...text].map((x) => x.charCodeAt(0));
  outer: for (let i = 0; i <= b.length - seq.length; i++) {
    for (let j = 0; j < seq.length; j++) if (b[i + j] !== seq[j]) continue outer;
    return true;
  }
  return false;
}
export function safeStem(name: string) {
  const stem = name
    .replace(/\.[^.]*$/, '')
    .replace(/_AllTools-(converted|resized)$/i, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
    .replace(/^\.+|\.+$/g, '')
    .trim();
  return (stem || 'pasted-image').slice(0, 120);
}
export function uniqueNames(names: string[]) {
  const seen = new Set<string>();
  return names.map((name) => {
    const dot = name.lastIndexOf('.');
    let candidate = name,
      n = 2;
    while (seen.has(candidate.toLowerCase()))
      candidate = `${name.slice(0, dot)} (${n++})${name.slice(dot)}`;
    seen.add(candidate.toLowerCase());
    return candidate;
  });
}
export function outputName(s: Source, mode: Mode) {
  return `${s.stem}_AllTools-${mode === 'convert' ? 'converted' : 'resized'}.${extension(s.result!.format)}`;
}
export function dimensions(w: number, h: number, s: Settings): [number, number] {
  const sw = s.rotate === 90 || s.rotate === 270 ? h : w,
    sh = s.rotate === 90 || s.rotate === 270 ? w : h;
  let dw = s.sizeMode === 'percent' ? Math.round((sw * s.percent) / 100) : s.width;
  let dh = s.sizeMode === 'percent' ? Math.round((sh * s.percent) / 100) : s.height;
  if (
    !Number.isSafeInteger(dw) ||
    !Number.isSafeInteger(dh) ||
    dw < 1 ||
    dh < 1 ||
    dw * dh > 100_000_000
  )
    throw Error('Invalid or unsafe output dimensions.');
  if (s.noEnlarge) {
    const scale = Math.min(1, sw / dw, sh / dh);
    if (s.fit === 'fill' || s.fit === 'stretch' || s.fit === 'pad')
      throw Error('Do not enlarge conflicts with exact-size modes. Choose Fit or disable it.');
    dw = Math.max(1, Math.round(dw * scale));
    dh = Math.max(1, Math.round(dh * scale));
  }
  if (s.fit === 'fit') {
    const scale = Math.min(dw / sw, dh / sh);
    return [Math.max(1, Math.round(sw * scale)), Math.max(1, Math.round(sh * scale))];
  }
  return [dw, dh];
}
export async function inspect(file: File): Promise<Source> {
  if (file.size > 150_000_000)
    throw Error('This file is too large to inspect safely in this browser.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const format = detect(bytes);
  if (!format) throw Error('Unsupported or invalid image. Try JPEG, PNG, WebP, BMP or static GIF.');
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (img.naturalWidth * img.naturalHeight > 100_000_000)
      throw Error('Image dimensions exceed the safe browser canvas budget.');
    let metadata: Metadata = { present: false, gps: false, summary: [] };
    let transparency: Source['transparency'] = format === 'jpeg' ? 'no' : 'unknown';
    if (format !== 'jpeg' && img.naturalWidth * img.naturalHeight <= 4_000_000) {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const x = c.getContext('2d', { willReadFrequently: true });
        if (x) {
          x.drawImage(img, 0, 0);
          const rgba = x.getImageData(0, 0, c.width, c.height).data;
          transparency = 'no';
          for (let i = 3; i < rgba.length; i += 4)
            if (rgba[i] < 255) {
              transparency = 'yes';
              break;
            }
        }
      } catch {
        transparency = 'unknown';
      }
    }
    if (format === 'jpeg') {
      try {
        const exifr = await import('exifr');
        const data = await exifr.parse(file, { tiff: true, exif: true, gps: true });
        if (data) {
          const summary = Object.entries(data)
            .filter(([k]) => !['thumbnail', 'MakerNote'].includes(k))
            .slice(0, 12)
            .map(([k, v]) => `${k}: ${String(v)}`);
          metadata = {
            present: summary.length > 0,
            gps: Boolean(data.latitude || data.longitude || data.GPSLatitude),
            summary,
          };
        }
      } catch {
        /* malformed EXIF is treated as unavailable */
      }
    }
    return {
      id: crypto.randomUUID(),
      file,
      stem: safeStem(file.name),
      format,
      width: img.naturalWidth,
      height: img.naturalHeight,
      animated: animated(bytes, format),
      metadata,
      transparency,
      url,
      status: 'ready',
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(Error('The browser could not decode this image.'));
    image.src = url;
  });
}
function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('Encoding failed.'))), type, quality),
  );
}
export async function supports(format: OutputFormat): Promise<boolean> {
  if (format === 'bmp') return true;
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const b = await canvasBlob(c, mime(format), 1);
  return b.type === mime(format) && detect(new Uint8Array(await b.arrayBuffer())) === format;
}
function bmpBlob(canvas: HTMLCanvasElement): Blob {
  const { width: w, height: h } = canvas,
    ctx = canvas.getContext('2d')!,
    pixels = ctx.getImageData(0, 0, w, h).data,
    row = Math.ceil((w * 3) / 4) * 4,
    size = 54 + row * h,
    bytes = new Uint8Array(size),
    view = new DataView(bytes.buffer);
  bytes[0] = 66;
  bytes[1] = 77;
  view.setUint32(2, size, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, w, true);
  view.setInt32(22, h, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, row * h, true);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = ((h - y - 1) * w + x) * 4,
        q = 54 + y * row + x * 3;
      bytes[q] = pixels[p + 2];
      bytes[q + 1] = pixels[p + 1];
      bytes[q + 2] = pixels[p];
    }
  return new Blob([bytes], { type: 'image/bmp' });
}
function encodeInWorker(
  job: {
    file: File;
    sourceWidth: number;
    sourceHeight: number;
    width: number;
    height: number;
    format: OutputFormat;
    settings: Settings;
    mode: Mode;
  },
  signal: AbortSignal,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    let finished = false;
    const finish = (error?: Error, blob?: Blob) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      worker.terminate();
      if (error) reject(error);
      else resolve(blob!);
    };
    const cancel = () => finish(Error('Cancelled.'));
    const timer = setTimeout(() => finish(Error('Worker timed out.')), 120_000);
    signal.addEventListener('abort', cancel, { once: true });
    worker.onerror = () => finish(Error('Worker failed.'));
    worker.onmessage = (
      event: MessageEvent<{ ok: true; blob: Blob } | { ok: false; error: string }>,
    ) => (event.data.ok ? finish(undefined, event.data.blob) : finish(Error(event.data.error)));
    if (signal.aborted) cancel();
    else worker.postMessage(job);
  });
}
export async function processImage(
  source: Source,
  settings: Settings,
  mode: Mode,
  signal: AbortSignal,
): Promise<Result> {
  if (signal.aborted) throw Error('Cancelled.');
  if (source.format === 'gif' && settings.format === 'source')
    throw Error('GIF output is unavailable. Choose PNG, JPEG, WebP or BMP explicitly.');
  const format: OutputFormat =
    settings.format === 'source' ? (source.format as OutputFormat) : settings.format;
  if (!(await supports(format)))
    throw Error(
      `${format.toUpperCase()} encoding is unavailable in this browser. Choose another format.`,
    );
  const [width, height] =
    mode === 'convert'
      ? [source.width, source.height]
      : dimensions(source.width, source.height, settings);
  if (
    format !== 'bmp' &&
    source.format !== 'gif' &&
    typeof Worker !== 'undefined' &&
    typeof OffscreenCanvas !== 'undefined'
  ) {
    try {
      const blob = await encodeInWorker(
        {
          file: source.file,
          sourceWidth: source.width,
          sourceHeight: source.height,
          width,
          height,
          format,
          settings,
          mode,
        },
        signal,
      );
      if (detect(new Uint8Array(await blob.slice(0, 32).arrayBuffer())) !== format)
        throw Error('Worker encoder returned a different format.');
      return {
        blob,
        url: URL.createObjectURL(blob),
        width,
        height,
        format,
        bytes: blob.size,
        oversized: settings.targetKB > 0 && blob.size > settings.targetKB * 1000,
      };
    } catch {
      if (signal.aborted) throw Error('Cancelled.');
      // Safe main-thread fallback for unsupported worker canvas implementations.
    }
  }
  const image = await loadImage(source.url);
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d', { willReadFrequently: format === 'bmp' });
  if (!ctx) throw Error('Canvas is unavailable.');
  if (format === 'jpeg' || format === 'bmp' || settings.fit === 'pad') {
    ctx.fillStyle = settings.background;
    ctx.fillRect(0, 0, width, height);
  }
  const rot = settings.rotate,
    rw = rot === 90 || rot === 270 ? source.height : source.width,
    rh = rot === 90 || rot === 270 ? source.width : source.height;
  let dx = 0,
    dy = 0,
    dw = width,
    dh = height;
  if (mode === 'resize' && settings.fit === 'pad') {
    const scale = Math.min(width / rw, height / rh);
    dw = Math.round(rw * scale);
    dh = Math.round(rh * scale);
    dx = Math.floor((width - dw) / 2);
    dy = Math.floor((height - dh) / 2);
  }
  if (mode === 'resize' && settings.fit === 'fill') {
    const scale = Math.max(width / rw, height / rh);
    dw = Math.round(rw * scale);
    dh = Math.round(rh * scale);
    dx = Math.floor((width - dw) / 2);
    dy = Math.floor((height - dh) / 2);
  }
  ctx.save();
  ctx.translate(dx + dw / 2, dy + dh / 2);
  ctx.scale(settings.flipX ? -1 : 1, settings.flipY ? -1 : 1);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    image,
    -(rot === 90 || rot === 270 ? dh : dw) / 2,
    -(rot === 90 || rot === 270 ? dw : dh) / 2,
    rot === 90 || rot === 270 ? dh : dw,
    rot === 90 || rot === 270 ? dw : dh,
  );
  ctx.restore();
  const encode = (quality: number) =>
    format === 'bmp' ? Promise.resolve(bmpBlob(c)) : canvasBlob(c, mime(format), quality);
  let blob = await encode(settings.quality),
    oversized = false;
  const target = settings.targetKB * 1000;
  if (target > 0 && blob.size > target && (format === 'jpeg' || format === 'webp')) {
    let best: Blob | undefined;
    for (let n = 19; n >= 1; n--) {
      if (signal.aborted) throw Error('Cancelled.');
      const candidate = await encode(n / 20);
      if (candidate.size <= target) {
        best = candidate;
        break;
      }
      if (candidate.size < blob.size) blob = candidate;
    }
    if (best) blob = best;
  }
  if (target > 0 && blob.size > target) oversized = true;
  if (signal.aborted) throw Error('Cancelled.');
  if (detect(new Uint8Array(await blob.slice(0, 32).arrayBuffer())) !== format)
    throw Error('Encoder returned a different format.');
  return {
    blob,
    url: URL.createObjectURL(blob),
    width,
    height,
    format,
    bytes: blob.size,
    oversized,
  };
}
export function release(s: Source) {
  URL.revokeObjectURL(s.url);
  if (s.result) URL.revokeObjectURL(s.result.url);
}
