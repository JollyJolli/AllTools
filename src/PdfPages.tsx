import { useEffect, useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
export function PdfPages({
  file,
  reorder,
  disabled,
  onOrder,
}: {
  file: File;
  reorder: boolean;
  disabled: boolean;
  onOrder: (order: string) => void;
}) {
  const [pages, setPages] = useState<number[]>([]),
    [urls, setUrls] = useState<string[]>([]),
    [error, setError] = useState('');
  const dragged = useRef<number | null>(null);
  useEffect(() => {
    const abort = new AbortController();
    const allocated: string[] = [];
    setPages([]);
    setUrls([]);
    setError('Loading previews…');
    void (async () => {
      try {
        if (file.size > 100_000_000) throw Error('PDF exceeds preview memory safeguard.');
        const bytes = new Uint8Array(await file.arrayBuffer());
        const pdf = await PDFDocument.load(bytes);
        if (pdf.getPageCount() > 5000)
          throw Error('More than 5,000 pages: use explicit page numbers instead of thumbnails.');
        abort.signal.throwIfAborted();
        setPages(pdf.getPageIndices());
        const { renderPdf } = await import('./pdf-render');
        const result = await renderPdf(
          bytes,
          `1-${Math.min(100, pdf.getPageCount())}`,
          72,
          'png',
          abort.signal,
          true,
        );
        abort.signal.throwIfAborted();
        result.forEach((r) => allocated.push(URL.createObjectURL(r.blob)));
        setUrls([...allocated]);
        setError(
          pdf.getPageCount() > 100
            ? 'Only the first 100 thumbnails are rendered to conserve memory.'
            : '',
        );
      } catch (e) {
        if (!abort.signal.aborted) setError(e instanceof Error ? e.message : 'Preview failed.');
      }
    })();
    return () => {
      abort.abort();
      allocated.forEach(URL.revokeObjectURL);
    };
  }, [file]);
  function move(from: number, to: number) {
    if (disabled || !reorder || to < 0 || to >= pages.length) return;
    const next = [...pages];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setPages(next);
    onOrder(next.map((p) => p + 1).join(','));
  }
  return (
    <section aria-label="Page previews">
      <p>{error}</p>
      <div className="pdf-pages">
        {pages.map((page, index) => (
          <div
            className="panel pdf-page"
            key={page}
            draggable={reorder && !disabled}
            onDragStart={() => {
              dragged.current = index;
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (dragged.current !== null) move(dragged.current, index);
              dragged.current = null;
            }}
          >
            {urls[page] && <img src={urls[page]} alt={`Page ${page + 1}`} />}
            <strong>Page {page + 1}</strong>
            {reorder && (
              <div>
                <button
                  aria-label={`Move page ${page + 1} earlier`}
                  disabled={disabled || index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  ←
                </button>
                <button
                  aria-label={`Move page ${page + 1} later`}
                  disabled={disabled || index === pages.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  →
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
