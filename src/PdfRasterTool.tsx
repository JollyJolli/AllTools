import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { safeStem } from './core';
import { type ImagePdfOptions } from './pdf-images';
export default function PdfRasterTool({ direction }: { direction: 'from-images' | 'to-images' }) {
  const [files, setFiles] = useState<File[]>([]),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('Choose files to begin.');
  const [selection, setSelection] = useState(''),
    [dpi, setDpi] = useState(144),
    [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [options, setOptions] = useState<ImagePdfOptions>({
    size: 'a4',
    landscape: false,
    margin: 24,
    fit: 'contain',
    firstFrame: false,
  });
  const [consent, setConsent] = useState(false),
    [output, setOutput] = useState<{ blob: Blob; name: string }[]>([]);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  async function run() {
    setConsent(false);
    setBusy(true);
    setOutput([]);
    abort.current = new AbortController();
    const signal = abort.current.signal;
    try {
      if (files.reduce((sum, f) => sum + f.size, 0) > 100_000_000)
        throw Error('Files exceed the 100 MB browser memory safeguard.');
      if (direction === 'from-images') {
        const { imagesToPdf } = await import('./pdf-images');
        const bytes = await imagesToPdf(files, options, signal);
        signal.throwIfAborted();
        setOutput([
          {
            blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
            name: 'AllTools-images.pdf',
          },
        ]);
      } else {
        const { renderPdf } = await import('./pdf-render');
        const results = await renderPdf(
          new Uint8Array(await files[0].arrayBuffer()),
          selection,
          dpi,
          format,
          signal,
        );
        signal.throwIfAborted();
        setOutput(
          results.map((r) => ({
            blob: r.blob,
            name: `${safeStem(files[0].name)}-page-${r.page}.${format === 'jpeg' ? 'jpg' : 'png'}`,
          })),
        );
      }
      setMessage('Finished. Results are ready to download.');
    } catch (e) {
      setMessage(
        signal.aborted ? 'Cancelled.' : e instanceof Error ? e.message : 'Processing failed.',
      );
    } finally {
      setBusy(false);
      setOptions((old) => ({ ...old, firstFrame: false }));
    }
  }
  async function download() {
    try {
      let { blob, name } = output[0];
      if (output.length > 1) {
        const { default: JSZip } = await import('jszip');
        const zip = new JSZip();
        output.forEach((r) => zip.file(r.name, r.blob));
        blob = await zip.generateAsync({ type: 'blob' });
        name = 'AllTools-Formen.zip';
      }
      const url = URL.createObjectURL(blob),
        a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setMessage('Download preparation failed. Browser memory may be exhausted.');
    }
  }
  const from = direction === 'from-images';
  return (
    <div className="toolpage">
      <header className="toolhead">
        <Link to="/" className="wordmark">
          AllTools <small>by Formen</small>
        </Link>
        <span>
          <Icon name="lock" /> Files stay on your device
        </span>
      </header>
      <main className="window pdf-workspace">
        <div className="titlebar">{from ? 'Images to PDF' : 'PDF to Images'}</div>
        <fieldset disabled={busy}>
          <legend>
            <Icon name="folder" /> Files
          </legend>
          <input
            aria-label={from ? 'Image files' : 'PDF files'}
            type="file"
            multiple={from}
            accept={
              from ? 'image/jpeg,image/png,image/webp,image/bmp,image/gif' : '.pdf,application/pdf'
            }
            onChange={(e) => {
              setFiles(Array.from(e.target.files || []));
              setOutput([]);
            }}
          />
          <ol>
            {files.map((f, i) => (
              <li key={i}>
                {f.name}{' '}
                <button
                  disabled={i === 0}
                  onClick={() => {
                    setFiles((old) => {
                      const next = [...old];
                      [next[i - 1], next[i]] = [next[i], next[i - 1]];
                      return next;
                    });
                    setOutput([]);
                  }}
                >
                  Move up
                </button>{' '}
                <button
                  onClick={() => {
                    setFiles(files.filter((_, index) => i !== index));
                    setOutput([]);
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ol>
        </fieldset>
        <fieldset disabled={busy}>
          <legend>
            <Icon name="settings" /> Options
          </legend>
          {from ? (
            <>
              <label>
                Page size{' '}
                <select
                  value={options.size}
                  onChange={(e) =>
                    setOptions({ ...options, size: e.target.value as ImagePdfOptions['size'] })
                  }
                >
                  <option value="a4">A4</option>
                  <option value="letter">US Letter</option>
                  <option value="image">Image dimensions</option>
                </select>
              </label>
              <label>
                Orientation{' '}
                <select
                  value={String(options.landscape)}
                  onChange={(e) => setOptions({ ...options, landscape: e.target.value === 'true' })}
                >
                  <option value="false">Portrait / original</option>
                  <option value="true">Landscape</option>
                </select>
              </label>
              <label>
                Margin (points){' '}
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={options.margin}
                  onChange={(e) => setOptions({ ...options, margin: Number(e.target.value) })}
                />
              </label>
              <label>
                Fit{' '}
                <select
                  value={options.fit}
                  onChange={(e) =>
                    setOptions({ ...options, fit: e.target.value as ImagePdfOptions['fit'] })
                  }
                >
                  <option value="contain">Fit entire image</option>
                  <option value="cover">Fill and crop</option>
                </select>
              </label>
            </>
          ) : (
            <>
              <label>
                Pages (blank = all){' '}
                <input
                  value={selection}
                  onChange={(e) => setSelection(e.target.value)}
                  placeholder="1,3-5"
                />
              </label>
              <label>
                Resolution (DPI){' '}
                <input
                  type="number"
                  min="36"
                  max="600"
                  value={dpi}
                  onChange={(e) => setDpi(Number(e.target.value))}
                />
              </label>
              <label>
                Image format{' '}
                <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
                  <option value="png">PNG</option>
                  <option value="jpeg">JPEG</option>
                </select>
              </label>
              <p>
                Encrypted PDFs are unsupported. Pages render on white; JPEG quality is 95%. PNG
                output is lossless.
              </p>
            </>
          )}
        </fieldset>
        <p>
          <button disabled={busy || !files.length} onClick={() => setConsent(true)}>
            <Icon name="convert" /> Convert
          </button>{' '}
          <button disabled={!busy} onClick={() => abort.current?.abort()}>
            Cancel
          </button>{' '}
          <button disabled={busy || !output.length} onClick={() => void download()}>
            <Icon name="download" /> Download
          </button>
        </p>
        <p role="status">{message}</p>
        <Link to="/">AllTools home</Link>
      </main>
      {consent && (
        <div className="overlay">
          <div
            className="dialog window"
            role="dialog"
            aria-modal="true"
            aria-label="Metadata choice"
          >
            <div className="titlebar">Metadata choice — required for this run</div>
            <div className="dialogbody">
              <p>
                Re-encoding removes supported descriptive metadata. Visual content and
                browser-managed color information remain. Originals are preserved.
              </p>
              {from && (
                <label>
                  <input
                    type="checkbox"
                    checked={options.firstFrame}
                    onChange={(e) => setOptions({ ...options, firstFrame: e.target.checked })}
                  />{' '}
                  Allow first-frame extraction from animated images for this run
                </label>
              )}
              <p>
                <button autoFocus onClick={() => setConsent(false)}>
                  Cancel
                </button>{' '}
                <button onClick={() => void run()}>Remove supported metadata and convert</button>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
