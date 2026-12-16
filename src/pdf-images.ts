import { PDFDocument } from 'pdf-lib';
import { inspect, release } from './core';
export type ImagePdfOptions = {
  size: 'image' | 'a4' | 'letter';
  landscape: boolean;
  margin: number;
  fit: 'contain' | 'cover';
  firstFrame: boolean;
};
export async function imagesToPdf(files: File[], options: ImagePdfOptions, signal: AbortSignal) {
  if (!Number.isFinite(options.margin) || options.margin < 0 || options.margin > 200)
    throw Error('Margin must be between 0 and 200 points.');
  const pdf = await PDFDocument.create();
  for (const file of files) {
    signal.throwIfAborted();
    const source = await inspect(file);
    try {
      if (source.animated && !options.firstFrame)
        throw Error('Animated image detected. Confirm first-frame extraction before processing.');
      const image = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = source.width;
      canvas.height = source.height;
      try {
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(Error('Image encoding failed.'))),
            'image/png',
          ),
        );
        const embedded = await pdf.embedPng(await blob.arrayBuffer());
        let [w, h] =
          options.size === 'a4'
            ? [595.28, 841.89]
            : options.size === 'letter'
              ? [612, 792]
              : [source.width + 2 * options.margin, source.height + 2 * options.margin];
        if (options.landscape && w < h) [w, h] = [h, w];
        const aw = w - 2 * options.margin,
          ah = h - 2 * options.margin;
        if (aw <= 0 || ah <= 0) throw Error('Margins leave no room for the image.');
        const page = pdf.addPage([w, h]);
        const scale = Math.min(aw / source.width, ah / source.height);
        if (options.fit === 'cover') {
          const crop = document.createElement('canvas');
          crop.width = Math.ceil(aw);
          crop.height = Math.ceil(ah);
          try {
            const factor = Math.max(crop.width / source.width, crop.height / source.height);
            crop
              .getContext('2d')!
              .drawImage(
                image,
                (crop.width - source.width * factor) / 2,
                (crop.height - source.height * factor) / 2,
                source.width * factor,
                source.height * factor,
              );
            const data = await new Promise<Blob>((resolve, reject) =>
              crop.toBlob((b) => (b ? resolve(b) : reject(Error('Crop failed.')))),
            );
            const cropped = await pdf.embedPng(await data.arrayBuffer());
            page.drawImage(cropped, {
              x: options.margin,
              y: options.margin,
              width: aw,
              height: ah,
            });
          } finally {
            crop.width = 0;
            crop.height = 0;
          }
        } else
          page.drawImage(embedded, {
            x: (w - source.width * scale) / 2,
            y: (h - source.height * scale) / 2,
            width: source.width * scale,
            height: source.height * scale,
          });
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        image.close();
      }
    } finally {
      release(source);
    }
  }
  signal.throwIfAborted();
  return pdf.save();
}
