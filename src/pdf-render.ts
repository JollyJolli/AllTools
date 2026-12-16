import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { pageSelection } from './pdf';
GlobalWorkerOptions.workerSrc = workerUrl;
export async function renderPdf(
  bytes: Uint8Array,
  selection: string,
  dpi: number,
  format: 'png' | 'jpeg',
  signal: AbortSignal,
  thumbnail = false,
) {
  if (!Number.isFinite(dpi) || dpi < 36 || dpi > 600)
    throw Error('Resolution must be between 36 and 600 DPI.');
  const task = getDocument({
    data: bytes,
    useSystemFonts: true,
    enableXfa: false,
  });
  const cancel = () => {
    void task.destroy();
  };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    signal.throwIfAborted();
    const pdf = await task.promise;
    const pages = pageSelection(selection, pdf.numPages);
    const output: { blob: Blob; page: number; width: number; height: number }[] = [];
    let total = 0;
    for (const index of pages) {
      signal.throwIfAborted();
      const page = await pdf.getPage(index + 1);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({
        scale: thumbnail ? 140 / Math.max(base.width, base.height) : dpi / 72,
      });
      const width = Math.ceil(viewport.width),
        height = Math.ceil(viewport.height);
      if (width * height > 32_000_000)
        throw Error('Page resolution exceeds the 32 megapixel memory safeguard. Reduce DPI.');
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      try {
        const rendering = page.render({ canvas, viewport, background: '#ffffff' });
        const stop = () => rendering.cancel();
        signal.addEventListener('abort', stop, { once: true });
        try {
          await rendering.promise;
        } finally {
          signal.removeEventListener('abort', stop);
        }
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(Error('Image encoding failed.'))),
            `image/${format}`,
            0.95,
          ),
        );
        total += blob.size;
        if (total > 150_000_000)
          throw Error('Rendered results exceed the memory safeguard. Select fewer pages.');
        output.push({ blob, page: index + 1, width, height });
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();
      }
    }
    return output;
  } finally {
    signal.removeEventListener('abort', cancel);
    await task.destroy();
  }
}
