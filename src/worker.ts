/// <reference lib="webworker" />
import type { OutputFormat, Settings, Mode } from './core';

type Job = {
  file: File;
  sourceWidth: number;
  sourceHeight: number;
  width: number;
  height: number;
  format: OutputFormat;
  settings: Settings;
  mode: Mode;
};
type Reply = { ok: true; blob: Blob } | { ok: false; error: string };
const scope = self as DedicatedWorkerGlobalScope;
scope.onmessage = async (event: MessageEvent<Job>) => {
  try {
    const { file, sourceWidth, sourceHeight, width, height, format, settings, mode } = event.data;
    if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined')
      throw Error('Offscreen canvas unavailable.');
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    try {
      if (bitmap.width !== sourceWidth || bitmap.height !== sourceHeight)
        throw Error('Decoder orientation differs from main thread.');
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error('Offscreen canvas context unavailable.');
      if (format === 'jpeg' || settings.fit === 'pad') {
        ctx.fillStyle = settings.background;
        ctx.fillRect(0, 0, width, height);
      }
      const rot = settings.rotate,
        rw = rot === 90 || rot === 270 ? sourceHeight : sourceWidth,
        rh = rot === 90 || rot === 270 ? sourceWidth : sourceHeight;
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
        bitmap,
        -(rot === 90 || rot === 270 ? dh : dw) / 2,
        -(rot === 90 || rot === 270 ? dw : dh) / 2,
        rot === 90 || rot === 270 ? dh : dw,
        rot === 90 || rot === 270 ? dw : dh,
      );
      ctx.restore();
      const type = `image/${format}`;
      const encode = (quality: number) => canvas.convertToBlob({ type, quality });
      let blob = await encode(settings.quality);
      const target = settings.targetKB * 1000;
      if (target > 0 && blob.size > target && (format === 'jpeg' || format === 'webp')) {
        let best: Blob | undefined;
        for (let n = 19; n >= 1; n--) {
          const candidate = await encode(n / 20);
          if (candidate.size <= target) {
            best = candidate;
            break;
          }
          if (candidate.size < blob.size) blob = candidate;
        }
        if (best) blob = best;
      }
      scope.postMessage({ ok: true, blob } satisfies Reply);
    } finally {
      bitmap.close();
    }
  } catch (e) {
    scope.postMessage({
      ok: false,
      error: String(e instanceof Error ? e.message : e),
    } satisfies Reply);
  }
};
