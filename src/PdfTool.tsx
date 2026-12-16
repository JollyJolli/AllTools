import { useState, useRef, useEffect } from 'react';
import { PdfPages } from './PdfPages';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { editPdf, type PdfOperation } from './pdf';

export const pdfTools: [PdfOperation, string][] = [
  ['merge', 'Merge PDF'],
  ['split', 'Split PDF'],
  ['rotate', 'Rotate PDF Pages'],
  ['reorder', 'Reorder PDF Pages'],
  ['extract', 'Extract PDF Pages'],
];
export default function PdfTool({ operation }: { operation: PdfOperation }) {
  const [files, setFiles] = useState<File[]>([]),
    [selection, setSelection] = useState(''),
    [angle, setAngle] = useState(90);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState('Choose PDF files. Processing stays on your device.');
  const [results, setResults] = useState<Uint8Array[]>([]);
  const abort = useRef<AbortController | null>(null);
  const [groups, setGroups] = useState(false);
  useEffect(() => () => abort.current?.abort(), []);
  async function run() {
    setBusy(true);
    setResults([]);
    abort.current = new AbortController();
    try {
      if (files.reduce((sum, file) => sum + file.size, 0) > 100_000_000)
        throw Error('This workspace accepts up to 100 MB to limit browser memory use.');
      const inputs = await Promise.all(
        files.map(async (file) => new Uint8Array(await file.arrayBuffer())),
      );
      const output = await editPdf(
        inputs,
        operation,
        selection,
        angle,
        abort.current.signal,
        groups,
      );
      setResults(output);
      setMessage(`${output.length} PDF document(s) ready.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'PDF processing failed.');
    } finally {
      setBusy(false);
    }
  }
  async function download() {
    let blob: Blob, name: string;
    if (results.length === 1) {
      blob = new Blob([new Uint8Array(results[0])], { type: 'application/pdf' });
      name = `AllTools-${operation}.pdf`;
    } else {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      results.forEach((bytes, index) => zip.file(`page-${index + 1}.pdf`, bytes));
      blob = await zip.generateAsync({ type: 'blob' });
      name = 'AllTools-Formen.zip';
    }
    const url = URL.createObjectURL(blob),
      link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  return (
    <div className="toolpage">
      <header className="toolhead">
        <Link to="/" className="wordmark">
          AllTools <small>by Formen</small>
        </Link>
        <span>Files stay on your device</span>
      </header>
      <main className="window" style={{ padding: 16 }}>
        <div className="titlebar">{pdfTools.find(([id]) => id === operation)?.[1]}</div>
        <p>
          PDF page content remains vector-based. Encrypted PDFs are unsupported. Copying pages does
          not preserve document-level forms, signatures, bookmarks or attachments.
        </p>
        <input
          aria-label="PDF files"
          type="file"
          accept="application/pdf,.pdf"
          multiple={operation === 'merge'}
          disabled={busy}
          onChange={(e) => {
            setFiles(Array.from(e.target.files || []));
            setResults([]);
          }}
        />
        <ol>
          {files.map((file, index) => (
            <li key={index}>
              {file.name}{' '}
              <button
                disabled={busy || index === 0}
                onClick={() =>
                  setFiles((old) => {
                    const next = [...old];
                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    return next;
                  })
                }
              >
                Move up
              </button>
            </li>
          ))}
        </ol>
        {operation !== 'merge' && (
          <label>
            Pages in output order (blank = all){' '}
            <input
              value={selection}
              disabled={busy}
              onChange={(e) => setSelection(e.target.value)}
              placeholder="1,3-5,2"
            />
          </label>
        )}
        {operation === 'split' && (
          <label>
            <input
              type="checkbox"
              checked={groups}
              disabled={busy}
              onChange={(e) => setGroups(e.target.checked)}
            />{' '}
            Group ranges with semicolons, e.g. 1-3;4-6. Otherwise split into individual selected
            pages.
          </label>
        )}
        {files[0] && (operation === 'reorder' || operation === 'rotate') && (
          <PdfPages
            file={files[0]}
            reorder={operation === 'reorder'}
            disabled={busy}
            onOrder={setSelection}
          />
        )}
        {operation === 'rotate' && (
          <label>
            Rotation{' '}
            <select value={angle} onChange={(e) => setAngle(Number(e.target.value))}>
              {[90, 180, 270].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        <p>
          <button disabled={busy || !files.length} onClick={() => void run()}>
            <Icon name="settings" /> Process PDF
          </button>{' '}
          <button disabled={!busy} onClick={() => abort.current?.abort()}>
            Cancel
          </button>{' '}
          <button disabled={busy || !results.length} onClick={() => void download()}>
            <Icon name="download" /> Download
          </button>
        </p>
        <p role="status">{message}</p>
        <Link to="/">AllTools home</Link>
      </main>
    </div>
  );
}
