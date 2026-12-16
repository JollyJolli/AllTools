import React, { useEffect, useState } from 'react';
import { ads, chooseAdIds } from './ads';
import { Icon } from './Icon';
import { AdArt } from './AdArt';
import { t } from './locales/en';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  defaults,
  dimensions,
  extension,
  inspect,
  outputName,
  presets,
  processImage,
  release,
  safeStem,
  supports,
  uniqueNames,
  type Mode,
  type OutputFormat,
  type Settings,
  type Source,
} from './core';
import './style.css';
const PdfTool = React.lazy(() => import('./PdfTool'));
const PdfRasterTool = React.lazy(() => import('./PdfRasterTool'));
const pdfEntries = [
  ['from-images', 'Images to PDF'],
  ['to-images', 'PDF to Images'],
  ['merge', 'Merge PDF'],
  ['split', 'Split PDF'],
  ['rotate', 'Rotate PDF Pages'],
  ['reorder', 'Reorder PDF Pages'],
  ['extract', 'Extract PDF Pages'],
] as const;

const adDialog = [
  "Congratulations! You've clicked on a fake ad.",
  'The owner of this website hates ads on websites. So instead of putting real ads here, we made our own stupid ones to recreate the classic Internet experience.',
  'No advertisers. No tracking. Just for fun.',
  'You have successfully generated $0.00 in revenue.',
];
const sizeText = (n: number) =>
  new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(n / 1000) + ' KB';
function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const b = [
          ...ref.current!.querySelectorAll<HTMLElement>('button,input,select,[tabindex]'),
        ].filter((x) => !x.hasAttribute('disabled'));
        if (e.shiftKey && document.activeElement === b[0]) {
          e.preventDefault();
          b[b.length - 1]?.focus();
        } else if (!e.shiftKey && document.activeElement === b[b.length - 1]) {
          e.preventDefault();
          b[0]?.focus();
        }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      old?.focus();
    };
  }, [close]);
  return (
    <div className="overlay">
      <div className="dialog window" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="titlebar">
          <strong>{title}</strong>
          <button onClick={close} aria-label="Close dialog">
            <Icon name="close" />
          </button>
        </div>
        <div className="dialogbody">{children}</div>
      </div>
    </div>
  );
}
function Ad({ index, open }: { index: number; open: () => void }) {
  const a = ads[index];
  return (
    <button
      className={`ad ad${index}`}
      data-ad-id={a.id}
      onClick={open}
      aria-label={a.accessibleCopy}
    >
      <span className="adart" aria-hidden="true">
        <AdArt id={a.id} />
      </span>
      <span className="adwords">
        <strong>{a.headline}</strong>
        <em>{a.subcopy}</em>
        <span className="adcta">{a.cta} ▸</span>
      </span>
    </button>
  );
}
let lastPublicAds: number[] | undefined;
function nextAdIds(pathname: string) {
  let saved: string | null = null;
  try {
    if (pathname === '/') saved = sessionStorage.getItem('alltools-last-home-ads');
  } catch {
    /* Optional storage. */
  }
  const previousHome = saved?.split(',').map(Number).filter(Number.isInteger) || [];
  const ids = chooseAdIds([
    ...(lastPublicAds ? [lastPublicAds] : []),
    ...(previousHome.length === 3 ? [previousHome] : []),
  ]);
  lastPublicAds = ids;
  try {
    if (pathname === '/') sessionStorage.setItem('alltools-last-home-ads', ids.join(','));
  } catch {
    /* Optional storage. */
  }
  return ids;
}
function PublicShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [ids] = useState(() => nextAdIds(pathname));
  return (
    <>
      <header className="sitehead">
        <div className="headinner">
          <Link to="/" className="wordmark">
            AllTools <small>by Formen</small>
          </Link>
          <span className="slogan">{t('slogan')}</span>
        </div>
        <nav>
          <Link to="/">
            <Icon name="home" /> {t('home')}
          </Link>
          <Link to="/image/convert">
            <Icon name="convert" /> {t('converter')}
          </Link>
          <Link to="/image/resize">
            <Icon name="resize" /> {t('resizer')}
          </Link>
          <Link to="/about">
            <Icon name="about" /> {t('about')}
          </Link>
          <Link to="/privacy">
            <Icon name="privacy" /> {t('privacy')}
          </Link>
          <a href="https://github.com/JollyJolli/AllTools" target="_blank" rel="noreferrer">
            <Icon name="github" /> {t('github')}
          </a>
        </nav>
      </header>
      <main className="publicwrap">
        <div className="banner">
          <Ad index={ids[0] - 1} open={() => setOpen(true)} />
        </div>
        <div className="publicgrid">
          <div>{children}</div>
          <aside className="sidebar">
            <div className="asidehead">SPONSORED NONSENSE</div>
            <Ad index={ids[1] - 1} open={() => setOpen(true)} />
            <Ad index={ids[2] - 1} open={() => setOpen(true)} />
            <div className="asidecopy">
              These fictional ads are only for fun. Nothing here tracks you.
            </div>
          </aside>
        </div>
      </main>
      <footer>
        <span>© Formen · Apache 2.0</span>
        <span>Made for the World Wide Web</span>
        <a href="/badge.svg" download="alltools-badge.svg">
          Get the 88×31 badge
        </a>
      </footer>
      {open && (
        <Dialog title="AllTools — Advertisement.exe" close={() => setOpen(false)}>
          {adDialog.map((x) => (
            <p key={x}>{x}</p>
          ))}
          <button onClick={() => setOpen(false)}>Understandable, have a nice day.</button>
        </Dialog>
      )}
    </>
  );
}
function Home() {
  return (
    <PublicShell>
      <section className="welcome">
        <div className="eyebrow">{t('welcome')}</div>
        <h1>{t('hero')}</h1>
        <p>{t('heroCopy')}</p>
        <div className="marquee">✦ 100% FREE ✦ OPEN SOURCE ✦ YOUR IMAGES STAY ON YOUR DEVICE ✦</div>
      </section>
      <div className="directory">
        <h2>{t('directory')}</h2>
        <div className="tooltiles">
          <Link to="/image/convert" className="tooltile">
            <span className="pixelicon">
              <Icon name="convert" />
            </span>
            <span>
              <strong>{t('converterTitle')}</strong>
              <small>{t('converterCopy')}</small>
              <u>{t('openTool')}</u>
            </span>
          </Link>
          <Link to="/image/resize" className="tooltile">
            <span className="pixelicon">
              <Icon name="resize" />
            </span>
            <span>
              <strong>{t('resizerTitle')}</strong>
              <small>{t('resizerCopy')}</small>
              <u>{t('openTool')}</u>
            </span>
          </Link>
        </div>
      </div>
      <div className="directory">
        <h2>PDF Tools</h2>
        <div className="tooltiles">
          {pdfEntries.map(([id, title]) => (
            <Link className="tooltile" key={id} to={`/pdf/${id}`}>
              <Icon name="folder" />
              <strong>{title}</strong>
            </Link>
          ))}
        </div>
      </div>
      <div className="infofoot">
        <h2>Private by design</h2>
        <p>
          Your image files are processed on your own device. This website has no accounts, tracking
          or real advertisements. The hosting provider receives ordinary requests for page files,
          but your images are never uploaded for processing.
        </p>
        <Link to="/privacy">Read the privacy page →</Link>
      </div>
    </PublicShell>
  );
}
function About() {
  return (
    <PublicShell>
      <article className="article">
        <h1>About AllTools</h1>
        <p>
          AllTools by Formen is a free, open-source collection of browser utilities. The first
          release includes an image converter and an image resizer.
        </p>
        <p>
          We like the bold, playful look of the early World Wide Web. Behind the pixels, the tools
          use your browser to process files locally.
        </p>
        <p>
          Source code and contributions:{' '}
          <a href="https://github.com/JollyJolli/AllTools">GitHub repository</a>. Licensed under
          Apache 2.0.
        </p>
        <h2>Buttons for your corner of the Web</h2>
        <p>
          Every badge is an original 88×31 graphic. Download the official badge or use this HTML:
        </p>
        <div className="badges">
          <a href="/badge.svg" download="alltools-badge.svg">
            <img src="/badge.svg" width="88" height="31" alt="AllTools by Formen badge" />
          </a>
          {[
            '100-free',
            'open-source',
            'formen-network',
            'no-tracking',
            'apache-2-0',
            'made-for-the-www',
            'best-viewed-with-eyes',
            'html-powered',
          ].map((n) => (
            <img
              key={n}
              src={`/badges/${n}.svg`}
              width="88"
              height="31"
              alt={n.replaceAll('-', ' ')}
            />
          ))}
        </div>
        <code className="embedcode">
          {
            '<a href="https://alltools.formen.cc/"><img src="https://alltools.formen.cc/badge.svg" width="88" height="31" alt="AllTools by Formen"></a>'
          }
        </code>
      </article>
    </PublicShell>
  );
}
function Privacy() {
  return (
    <PublicShell>
      <article className="article">
        <h1>Privacy</h1>
        <h2>Your files stay local</h2>
        <p>
          Selected images, thumbnails, results, filenames and metadata stay in volatile browser
          memory. Processing runs on your device. Closing or clearing the workspace releases the
          files. We do not store job history or upload images.
        </p>
        <h2>Website requests</h2>
        <p>
          Your browser requests the site's static files from its host. The hosting provider may keep
          ordinary access logs. There are no analytics, accounts, cookies, trackers or real
          advertisements here.
        </p>
        <h2>Preferences</h2>
        <p>
          Tool settings and custom presets may be saved in local storage on your device. Metadata
          consent is requested on every run and is never remembered.
        </p>
        <h2>Metadata</h2>
        <p>
          Canvas-based output strips supported descriptive metadata such as EXIF and GPS. Embedded
          color profiles and structural data may be handled by the browser and cannot be guaranteed
          to be removed or preserved.
        </p>
      </article>
    </PublicShell>
  );
}
function NotFound() {
  return (
    <PublicShell>
      <article className="errorpage">
        <div className="erroricon">
          <Icon name="error" />
        </div>
        <h1>404 — Page Not Found</h1>
        <p>The page you requested has wandered off the Information Superhighway.</p>
        <p>
          <Link to="/">
            <Icon name="home" /> Return to AllTools Home
          </Link>
        </p>
      </article>
    </PublicShell>
  );
}

const pageMeta: Record<string, [string, string]> = {
  '/': ['AllTools by Formen', 'Free browser image tools. Your files. Your device. Your tools.'],
  '/image/convert': [
    'Image Converter — AllTools by Formen',
    'Convert JPEG, PNG, WebP and BMP images on your device.',
  ],
  '/image/resize': [
    'Image Resizer — AllTools by Formen',
    'Resize, crop, rotate and flip images locally in your browser.',
  ],
  '/about': [
    'About — AllTools by Formen',
    'Learn about AllTools, a free open-source browser utility site.',
  ],
  '/privacy': [
    'Privacy — AllTools by Formen',
    'How AllTools processes files locally and handles ordinary website requests.',
  ],
};
function MetadataHead() {
  const { pathname } = useLocation();
  useEffect(() => {
    const [title, description] = pageMeta[pathname] || [
      'Page Not Found — AllTools by Formen',
      'The requested AllTools page was not found.',
    ];
    document.title = title;
    document.querySelector('meta[name=description]')?.setAttribute('content', description);
    document
      .querySelector('link[rel=canonical]')
      ?.setAttribute('href', `https://alltools.formen.cc${pathname}`);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  }, [pathname]);
  return null;
}
const loadingMessages = [
  'Connecting to the World Wide Web...',
  'Counting pixels...',
  'Feeding the JPEGs...',
  'Downloading absolutely no RAM...',
  'Untangling the Internet cables...',
  'Summoning the PNGs...',
  'Searching for the missing pixels...',
  'Polishing the floppy disks...',
];
function LoadingScreen() {
  const [message] = useState(
    () => loadingMessages[Math.floor(Math.random() * loadingMessages.length)],
  );
  return (
    <div className="boot-screen" role="status" aria-label="Loading AllTools">
      <div className="boot-window">
        <div className="boot-title">
          <span>
            <Icon name="image" /> AllTools.exe
          </span>
          <span className="boot-title-controls" aria-hidden="true">
            _ □ ×
          </span>
        </div>
        <div className="boot-body">
          <div className="boot-brand">
            AllTools <small>by Formen</small>
          </div>
          <p>Preparing your local workspace</p>
          <div className="boot-track" aria-hidden="true">
            <div className="boot-segments" />
          </div>
          <p className="boot-message">{message}</p>
          <div className="boot-rule" />
          <small>Please do not unplug the Internet.</small>
        </div>
      </div>
    </div>
  );
}
function App() {
  const [workspaces, setWorkspaces] = useState<Record<Mode, Source[]>>({ convert: [], resize: [] });
  const update = (mode: Mode, fn: (s: Source[]) => Source[]) =>
    setWorkspaces((p) => ({ ...p, [mode]: fn(p[mode]) }));
  return (
    <BrowserRouter>
      <MetadataHead />
      <Routes>
        {pdfEntries.map(([id]) => (
          <Route
            key={id}
            path={`/pdf/${id}`}
            element={
              <React.Suspense fallback={<LoadingScreen />}>
                {id === 'from-images' || id === 'to-images' ? (
                  <PdfRasterTool key={id} direction={id} />
                ) : (
                  <PdfTool key={id} operation={id} />
                )}
              </React.Suspense>
            }
          />
        ))}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route
          path="/image/convert"
          element={
            <Tool
              key="convert"
              mode="convert"
              files={workspaces.convert}
              targetCount={workspaces.resize.length}
              update={(fn) => update('convert', fn)}
              transfer={(files, replace) =>
                update('resize', (p) => {
                  if (replace) p.forEach(release);
                  return replace ? files : [...p, ...files];
                })
              }
            />
          }
        />
        <Route
          path="/image/resize"
          element={
            <Tool
              key="resize"
              mode="resize"
              files={workspaces.resize}
              targetCount={workspaces.convert.length}
              update={(fn) => update('resize', fn)}
              transfer={(files, replace) =>
                update('convert', (p) => {
                  if (replace) p.forEach(release);
                  return replace ? files : [...p, ...files];
                })
              }
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

type ToolProps = {
  mode: Mode;
  files: Source[];
  targetCount: number;
  update: (fn: (s: Source[]) => Source[]) => void;
  transfer: (files: Source[], replace: boolean) => void;
};
function Tool({ mode, files, targetCount, update, transfer }: ToolProps) {
  const navigate = useNavigate();
  const input = React.useRef<HTMLInputElement>(null);
  const abort = React.useRef<AbortController | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [active, setActive] = useState<string>('');
  const [advanced, setAdvanced] = useState(false);
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      return {
        ...defaults,
        ...JSON.parse(localStorage.getItem(`alltools-${mode}-settings`) || '{}'),
      };
    } catch {
      return defaults;
    }
  });
  const [dialog, setDialog] = useState<
    'metadata' | 'clear' | 'transfer' | 'transfer-destination' | 'help' | null
  >(null);
  const [clearAfterTransfer, setClearAfterTransfer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Ready. Add images to begin.');
  const [formats, setFormats] = useState<OutputFormat[]>(['jpeg', 'png', 'bmp']);
  const [initializing, setInitializing] = useState(true);
  const [customPresets, setCustomPresets] = useState<Record<string, [number, number]>>(() => {
    try {
      return JSON.parse(localStorage.getItem('alltools-presets') || '{}');
    } catch {
      return {};
    }
  });
  const [compare, setCompare] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = React.useRef<{
    kind: 'pan' | 'split';
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [animationApproved, setAnimationApproved] = useState(false);
  const [alphaApproved, setAlphaApproved] = useState(false);
  const [oversizedApproved, setOversizedApproved] = useState(false);
  useEffect(() => {
    Promise.all(
      (['jpeg', 'png', 'webp', 'bmp'] as OutputFormat[]).map(
        async (f) => [f, await supports(f)] as const,
      ),
    )
      .then((p) => setFormats(p.filter((x) => x[1]).map((x) => x[0])))
      .finally(() => setInitializing(false));
  }, []);
  useEffect(
    () => localStorage.setItem(`alltools-${mode}-settings`, JSON.stringify(settings)),
    [settings, mode],
  );
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (files.length) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [files.length]);
  const activeFile = files.find((x) => x.id === active) || files[0];
  const previewPointer = (e: React.PointerEvent<HTMLDivElement>, phase: 'down' | 'move' | 'up') => {
    if (phase === 'up') {
      drag.current = null;
      return;
    }
    if (phase === 'down') {
      if (e.altKey && zoom > 1)
        drag.current = { kind: 'pan', x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
      else if (activeFile?.result)
        drag.current = { kind: 'split', x: e.clientX, y: e.clientY, panX: 0, panY: 0 };
      if (drag.current) e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!drag.current) return;
    if (drag.current.kind === 'pan')
      setPan({
        x: drag.current.panX + e.clientX - drag.current.x,
        y: drag.current.panY + e.clientY - drag.current.y,
      });
    else {
      const rect = e.currentTarget.getBoundingClientRect();
      setCompare(
        Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100))),
      );
    }
  };
  const effectiveFormat =
    activeFile?.override?.format ||
    (settings.format === 'source' ? activeFile?.format : settings.format);
  const needsGifFormat = files.some(
    (x) =>
      (selected.length ? selected.includes(x.id) : true) &&
      x.format === 'gif' &&
      (x.override?.format || settings.format) === 'source',
  );
  const needsAlphaChoice = files.some(
    (x) =>
      (selected.length ? selected.includes(x.id) : true) &&
      x.transparency !== 'no' &&
      ['jpeg', 'bmp'].includes(
        String(x.override?.format || (settings.format === 'source' ? x.format : settings.format)),
      ),
  );
  const ingest = async (items: FileList | File[]) => {
    const added: Source[] = [];
    for (const f of Array.from(items)) {
      try {
        added.push(await inspect(f));
      } catch (e) {
        setMessage(`${f.name}: ${String(e instanceof Error ? e.message : e)}`);
      }
    }
    if (added.length) {
      update((p) => [...p, ...added]);
      setActive(added[0].id);
      setSelected(added.map((x) => x.id));
      setMessage(`${added.length} image(s) added.`);
    }
  };
  const set = (p: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...p }));
    if (files.some((x) => x.result))
      setMessage('Settings changed. Process again to update existing results.');
  };
  const setOverride = (p: Partial<Settings>) => {
    if (!activeFile) return;
    update((list) =>
      list.map((x) => (x.id === activeFile.id ? { ...x, override: { ...x.override, ...p } } : x)),
    );
    if (activeFile.result)
      setMessage('Override changed. Process this image again to update its result.');
  };
  const remove = () => {
    update((p) => {
      const next = p.filter((x) => !selected.includes(x.id));
      p.filter((x) => selected.includes(x.id)).forEach(release);
      return next;
    });
    setSelected([]);
    setActive('');
  };
  const download = async (chosen: Source[]) => {
    const done = chosen.filter((x) => x.result && (!x.result.oversized || oversizedApproved));
    if (!done.length) {
      setMessage('No eligible results. Accept an oversized result before downloading it.');
      return;
    }
    if (done.length === 1) {
      const s = done[0];
      save(s.result!.blob, outputName(s, mode));
    } else {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const names = uniqueNames(done.map((s) => `${s.stem}.${extension(s.result!.format)}`));
      done.forEach((s, i) => zip.file(names[i], s.result!.blob));
      save(await zip.generateAsync({ type: 'blob' }), 'AllTools-Formen.zip');
    }
    setMessage(`${done.length} result(s) downloaded.`);
  };
  const run = async () => {
    if (busy || !files.length) return;
    setDialog(null);
    setBusy(true);
    setMessage('Processing...');
    abort.current = new AbortController();
    const target = selected.length ? files.filter((x) => selected.includes(x.id)) : files;
    for (const s of target) {
      if (abort.current.signal.aborted) break;
      update((p) =>
        p.map((x) => (x.id === s.id ? { ...x, status: 'working', error: undefined } : x)),
      );
      try {
        if (s.animated && !animationApproved)
          throw Error('Animated image: confirm first-frame extraction before processing.');
        const opts = { ...settings, ...s.override };
        const result = await processImage(s, opts, mode, abort.current.signal);
        update((p) =>
          p.map((x) => {
            if (x.id !== s.id) return x;
            if (x.result) URL.revokeObjectURL(x.result.url);
            return { ...x, status: 'done', result };
          }),
        );
      } catch (e) {
        update((p) =>
          p.map((x) =>
            x.id === s.id
              ? {
                  ...x,
                  status: abort.current?.signal.aborted ? 'cancelled' : 'error',
                  error: String(e instanceof Error ? e.message : e),
                }
              : x,
          ),
        );
      }
    }
    setBusy(false);
    setAnimationApproved(false);
    setAlphaApproved(false);
    setMessage(
      abort.current.signal.aborted
        ? 'Cancelled. Completed results were kept.'
        : 'Processing finished.',
    );
  };
  const goTransfer = (replace: boolean, clearSource = clearAfterTransfer) => {
    const done = files.filter(
      (x) => x.result && (selected.length ? selected.includes(x.id) : true),
    );
    if (!done.length) {
      setMessage('No results to transfer.');
      return;
    }
    transfer(
      done.map((s) => {
        const b = s.result!.blob;
        const f = new File([b], `${s.stem}.${extension(s.result!.format)}`, { type: b.type });
        return {
          ...s,
          id: crypto.randomUUID(),
          file: f,
          url: URL.createObjectURL(f),
          format: s.result!.format,
          width: s.result!.width,
          height: s.result!.height,
          result: undefined,
          status: 'ready',
          override: undefined,
          animated: false,
          transparency:
            s.result!.format === 'jpeg' || s.result!.format === 'bmp' ? 'no' : s.transparency,
          metadata: { present: false, gps: false, summary: [] },
        };
      }),
      replace,
    );
    if (clearSource) {
      files.forEach(release);
      update(() => []);
      setSelected([]);
      setActive('');
    }
    setDialog(null);
    navigate(mode === 'convert' ? '/image/resize' : '/image/convert');
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        input.current?.click();
      }
      if (mod && e.key === 'Enter') {
        e.preventDefault();
        if (!busy) setDialog('metadata');
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void download(files.filter((x) => (selected.length ? selected.includes(x.id) : true)));
      }
      if (mod && e.key === '0') {
        e.preventDefault();
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      if (e.key === 'Delete') remove();
      if (e.key === 'Escape') {
        setDialog(null);
        abort.current?.abort();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      if (e.clipboardData?.files.length) void ingest(e.clipboardData.files);
    };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  });
  if (initializing) return <LoadingScreen />;
  return (
    <div
      className="toolpage"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void ingest(e.dataTransfer.files);
      }}
    >
      <header className="toolhead">
        <Link to="/" className="wordmark">
          AllTools <small>by Formen</small>
        </Link>
        <span>Your files. Your device. Your tools.</span>
        <Link to={mode === 'convert' ? '/image/resize' : '/image/convert'}>
          <Icon name={mode === 'convert' ? 'resize' : 'convert'} />{' '}
          {mode === 'convert' ? 'Resizer' : 'Converter'} <Icon name="right" />
        </Link>
      </header>
      <main className="toolwindow window">
        <div className="titlebar">
          <strong>
            <Icon name={mode === 'convert' ? 'convert' : 'resize'} /> AllTools — Image{' '}
            {mode === 'convert' ? 'Converter' : 'Resizer'}
          </strong>
          <span>Local workspace</span>
        </div>
        <div className="menubar">
          {['File', 'Edit', 'Options', 'Help'].map((m) => (
            <div className="menugroup" key={m}>
              <button onClick={() => setMenu(menu === m ? null : m)} aria-expanded={menu === m}>
                <Icon
                  name={
                    m === 'File'
                      ? 'folder'
                      : m === 'Edit'
                        ? 'image'
                        : m === 'Options'
                          ? 'settings'
                          : 'help'
                  }
                />{' '}
                {m}
              </button>
              {menu === m && (
                <div className="menudrop">
                  {(m === 'File'
                    ? [
                        ['Add images', () => input.current?.click()],
                        [
                          'Download selected',
                          () => void download(files.filter((x) => selected.includes(x.id))),
                        ],
                        ['Clear workspace', () => setDialog('clear')],
                      ]
                    : m === 'Edit'
                      ? [
                          ['Remove selected', remove],
                          ['Select all', () => setSelected(files.map((x) => x.id))],
                          ['Reset settings', () => setSettings(defaults)],
                        ]
                      : m === 'Options'
                        ? [
                            ['Basic / Advanced', () => setAdvanced((x) => !x)],
                            ['Send results to other tool', () => setDialog('transfer')],
                          ]
                        : [['Help and shortcuts', () => setDialog('help')]]
                  ).map(([label, action]) => (
                    <button
                      key={String(label)}
                      onClick={() => {
                        (action as () => void)();
                        setMenu(null);
                      }}
                    >
                      {String(label)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="toolcontent">
          <section className="queue panel">
            <div className="panelhead">
              <strong>
                <Icon name="images" /> Files ({files.length})
              </strong>
              <span>{busy ? 'Working…' : 'Ready'}</span>
            </div>
            <div className="queueactions">
              <button onClick={() => input.current?.click()}>
                <Icon name="upload" /> Add images
              </button>
              <button onClick={remove} disabled={!selected.length}>
                <Icon name="remove" /> Remove
              </button>
              <button onClick={() => setDialog('clear')} disabled={!files.length}>
                <Icon name="remove" /> Clear
              </button>
            </div>
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/bmp,image/gif"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) void ingest(e.target.files);
                e.target.value = '';
              }}
            />
            <div className="dropnote">
              <Icon name="upload" /> Drop images here, paste from clipboard, or choose files.
            </div>
            <div className="filelist">
              {files.map((s) => (
                <div className={`fileitem ${activeFile?.id === s.id ? 'active' : ''}`} key={s.id}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${s.stem}`}
                    checked={selected.includes(s.id)}
                    onChange={(e) =>
                      setSelected((p) =>
                        e.target.checked ? [...p, s.id] : p.filter((x) => x !== s.id),
                      )
                    }
                  />
                  <button onClick={() => setActive(s.id)}>
                    <img src={s.url} alt="" />
                    <span>
                      <strong>{s.file.name}</strong>
                      <small>
                        {s.width}×{s.height} · {sizeText(s.file.size)} · {s.format.toUpperCase()} ·
                        alpha {s.transparency}
                      </small>
                      <small className={`status ${s.status}`}>
                        {s.status}
                        {s.error ? `: ${s.error}` : ''}
                      </small>
                    </span>
                  </button>
                  {s.result && (
                    <button
                      className="filedownload"
                      aria-label={`Download ${s.file.name}`}
                      onClick={() => void download([s])}
                    >
                      <Icon name="download" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
          <section className="preview panel">
            <div className="panelhead">
              <strong>
                <Icon name="image" /> Preview
              </strong>
              <span>
                {activeFile ? `${activeFile.width} × ${activeFile.height}` : 'No image selected'}
              </span>
            </div>
            {activeFile ? (
              <>
                <div
                  className="previewbox"
                  onPointerDown={(e) => previewPointer(e, 'down')}
                  onPointerMove={(e) => previewPointer(e, 'move')}
                  onPointerUp={(e) => previewPointer(e, 'up')}
                  onPointerCancel={(e) => previewPointer(e, 'up')}
                >
                  {activeFile.result ? (
                    <div
                      className="compare"
                      style={
                        {
                          '--split': `${compare}%`,
                          '--zoom': zoom,
                          '--panx': `${pan.x}px`,
                          '--pany': `${pan.y}px`,
                        } as React.CSSProperties
                      }
                    >
                      <img src={activeFile.url} alt="Before" />
                      <div className="after">
                        <img src={activeFile.result.url} alt="After" />
                      </div>
                      <div className="divider" />
                    </div>
                  ) : (
                    <img
                      src={activeFile.url}
                      alt={`Preview of ${activeFile.stem}`}
                      style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}
                    />
                  )}
                </div>
                {activeFile.result && (
                  <>
                    <label className="sliderlabel">
                      Before / after{' '}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={compare}
                        onChange={(e) => setCompare(Number(e.target.value))}
                      />
                    </label>
                    <div className="resultstats">
                      {activeFile.width}×{activeFile.height} → {activeFile.result.width}×
                      {activeFile.result.height}
                      <br />
                      {sizeText(activeFile.file.size)} → {sizeText(activeFile.result.bytes)} (
                      {Math.abs(
                        Math.round((1 - activeFile.result.bytes / activeFile.file.size) * 100),
                      )}
                      % {activeFile.result.bytes < activeFile.file.size ? 'smaller' : 'larger'})
                    </div>
                    {activeFile.result.oversized && (
                      <label className="warning">
                        <input
                          type="checkbox"
                          checked={oversizedApproved}
                          onChange={(e) => setOversizedApproved(e.target.checked)}
                        />{' '}
                        Target size was not attainable. Accept this result at{' '}
                        {sizeText(activeFile.result.bytes)}.
                      </label>
                    )}
                  </>
                )}
                <div className="zoom">
                  <button
                    aria-label="Zoom out"
                    onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))}
                  >
                    <Icon name="zoomOut" />
                  </button>
                  <span>{Math.round(zoom * 100)}%</span>
                  <button
                    aria-label="Zoom in"
                    onClick={() => setZoom((z) => Math.min(4, z + 0.25))}
                  >
                    <Icon name="zoomIn" />
                  </button>
                  <button
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                  >
                    Reset
                  </button>
                  <small>Alt+drag to pan</small>
                </div>
              </>
            ) : (
              <div className="emptypreview">
                ▧<p>Your images will appear here.</p>
              </div>
            )}
          </section>
          <section className="settings panel">
            <div className="panelhead">
              <strong>
                <Icon name="settings" /> Settings
              </strong>
              <button onClick={() => setAdvanced((x) => !x)}>
                {advanced ? 'Basic' : 'Advanced'}
              </button>
            </div>
            <label>
              Output format
              <select
                value={settings.format}
                onChange={(e) => set({ format: e.target.value as Settings['format'] })}
              >
                <option value="source">
                  Same as source {mode === 'convert' ? '(where available)' : ''}
                </option>
                {formats.map((f) => (
                  <option key={f} value={f}>
                    {f.toUpperCase()}
                  </option>
                ))}
              </select>
            </label>
            {mode === 'resize' && (
              <>
                <label>
                  Size method
                  <select
                    value={settings.sizeMode}
                    onChange={(e) => set({ sizeMode: e.target.value as Settings['sizeMode'] })}
                  >
                    <option value="pixels">Pixels</option>
                    <option value="percent">Percentage</option>
                    <option value="preset">Preset</option>
                  </select>
                </label>
                {settings.sizeMode === 'percent' ? (
                  <>
                    <label>
                      Percentage
                      <input
                        type="number"
                        min="1"
                        max="1000"
                        value={settings.percent}
                        onChange={(e) => set({ percent: Number(e.target.value) })}
                      />
                    </label>
                    <div className="shortcuts">
                      {[25, 50, 75, 100, 150, 200].map((n) => (
                        <button key={n} onClick={() => set({ percent: n })}>
                          {n}%
                        </button>
                      ))}
                    </div>
                  </>
                ) : settings.sizeMode === 'preset' ? (
                  <label>
                    Preset
                    <select
                      value={settings.preset}
                      onChange={(e) => {
                        const p = { ...presets, ...customPresets }[e.target.value];
                        set({ preset: e.target.value, width: p[0], height: p[1] });
                      }}
                    >
                      {Object.keys({ ...presets, ...customPresets }).map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <div className="dimensions">
                    <label>
                      Width
                      <input
                        type="number"
                        min="1"
                        value={settings.width}
                        onChange={(e) =>
                          set({
                            width: Number(e.target.value),
                            ...(settings.lock && activeFile
                              ? {
                                  height: Math.max(
                                    1,
                                    Math.round(
                                      (Number(e.target.value) * activeFile.height) /
                                        activeFile.width,
                                    ),
                                  ),
                                }
                              : {}),
                          })
                        }
                      />
                    </label>
                    <label>
                      Height
                      <input
                        type="number"
                        min="1"
                        value={settings.height}
                        onChange={(e) =>
                          set({
                            height: Number(e.target.value),
                            ...(settings.lock && activeFile
                              ? {
                                  width: Math.max(
                                    1,
                                    Math.round(
                                      (Number(e.target.value) * activeFile.width) /
                                        activeFile.height,
                                    ),
                                  ),
                                }
                              : {}),
                          })
                        }
                      />
                    </label>
                  </div>
                )}
                <label className="check">
                  <input
                    type="checkbox"
                    checked={settings.lock}
                    onChange={(e) => set({ lock: e.target.checked })}
                  />{' '}
                  Lock aspect ratio
                </label>
                <label>
                  Resize mode
                  <select
                    value={settings.fit}
                    onChange={(e) => set({ fit: e.target.value as Settings['fit'] })}
                  >
                    <option value="fit">Fit within bounds</option>
                    <option value="fill">Fill and crop</option>
                    <option value="stretch">Stretch</option>
                    <option value="pad">Pad to size</option>
                  </select>
                </label>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={settings.noEnlarge}
                    onChange={(e) => set({ noEnlarge: e.target.checked })}
                  />{' '}
                  Do not enlarge smaller images
                </label>
                <div className="note">
                  Fit keeps the whole image. Fill crops; Stretch may distort; Pad adds margins.
                  Pixels are rounded to the nearest whole number.
                </div>
                {advanced && (
                  <>
                    <label>
                      Rotate
                      <select
                        value={settings.rotate}
                        onChange={(e) =>
                          set({ rotate: Number(e.target.value) as Settings['rotate'] })
                        }
                      >
                        <option value="0">None</option>
                        <option value="90">90° clockwise</option>
                        <option value="270">90° counterclockwise</option>
                        <option value="180">180°</option>
                      </select>
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={settings.flipX}
                        onChange={(e) => set({ flipX: e.target.checked })}
                      />{' '}
                      <Icon name="rotateRight" /> Flip horizontal
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={settings.flipY}
                        onChange={(e) => set({ flipY: e.target.checked })}
                      />{' '}
                      <Icon name="rotateLeft" /> Flip vertical
                    </label>
                    {settings.sizeMode !== 'percent' && (
                      <button
                        onClick={() => {
                          const name = prompt('Custom preset name');
                          if (!name) return;
                          const p = {
                            ...customPresets,
                            [safeStem(name)]: [settings.width, settings.height] as [number, number],
                          };
                          setCustomPresets(p);
                          localStorage.setItem('alltools-presets', JSON.stringify(p));
                        }}
                      >
                        <Icon name="settings" /> Save custom preset
                      </button>
                    )}
                    {customPresets[settings.preset] && (
                      <>
                        <button
                          onClick={() => {
                            const name = prompt('Edit preset name', settings.preset);
                            if (!name) return;
                            const next = { ...customPresets };
                            delete next[settings.preset];
                            next[safeStem(name)] = [settings.width, settings.height];
                            setCustomPresets(next);
                            localStorage.setItem('alltools-presets', JSON.stringify(next));
                            set({ preset: safeStem(name) });
                          }}
                        >
                          Edit selected custom preset
                        </button>
                        <button
                          onClick={() => {
                            const p = { ...customPresets };
                            delete p[settings.preset];
                            setCustomPresets(p);
                            localStorage.setItem('alltools-presets', JSON.stringify(p));
                            set({ preset: 'HD' });
                          }}
                        >
                          <Icon name="remove" /> Delete selected custom preset
                        </button>
                      </>
                    )}
                  </>
                )}
              </>
            )}
            {advanced && (
              <>
                {(effectiveFormat === 'jpeg' || effectiveFormat === 'webp' || !activeFile) && (
                  <label>
                    Quality ({Math.round(settings.quality * 100)}%)
                    <input
                      type="range"
                      min="0.05"
                      max="1"
                      step="0.01"
                      value={settings.quality}
                      onChange={(e) => set({ quality: Number(e.target.value) })}
                    />
                  </label>
                )}
                <label>
                  Maximum output size (KB; 0 = off)
                  <input
                    type="number"
                    min="0"
                    value={settings.targetKB}
                    onChange={(e) => set({ targetKB: Number(e.target.value) })}
                  />
                </label>
                <label>
                  Opaque background / padding
                  <input
                    type="color"
                    value={settings.background}
                    onChange={(e) => set({ background: e.target.value })}
                  />
                </label>
                {activeFile && (
                  <>
                    <h3>Selected image override</h3>
                    <label>
                      Format
                      <select
                        value={activeFile.override?.format || 'inherit'}
                        onChange={(e) =>
                          setOverride({
                            format:
                              e.target.value === 'inherit'
                                ? undefined
                                : (e.target.value as OutputFormat),
                          })
                        }
                      >
                        <option value="inherit">Inherit global</option>
                        {formats.map((f) => (
                          <option key={f} value={f}>
                            {f.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </label>
                    {(effectiveFormat === 'jpeg' || effectiveFormat === 'webp') && (
                      <label>
                        Quality override (
                        {Math.round((activeFile.override?.quality ?? settings.quality) * 100)}%)
                        <input
                          type="range"
                          min="0.05"
                          max="1"
                          step="0.01"
                          value={activeFile.override?.quality ?? settings.quality}
                          onChange={(e) => setOverride({ quality: Number(e.target.value) })}
                        />
                      </label>
                    )}
                    {mode === 'resize' && settings.sizeMode === 'percent' && (
                      <label>
                        Percentage override
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          value={activeFile.override?.percent ?? settings.percent}
                          onChange={(e) => setOverride({ percent: Number(e.target.value) })}
                        />
                      </label>
                    )}
                    {mode === 'resize' && settings.sizeMode !== 'percent' && (
                      <div className="dimensions">
                        <label>
                          Width override
                          <input
                            type="number"
                            min="1"
                            value={activeFile.override?.width ?? settings.width}
                            onChange={(e) =>
                              setOverride({
                                width: Number(e.target.value),
                                ...(settings.lock
                                  ? {
                                      height: Math.max(
                                        1,
                                        Math.round(
                                          (Number(e.target.value) * activeFile.height) /
                                            activeFile.width,
                                        ),
                                      ),
                                    }
                                  : {}),
                              })
                            }
                          />
                        </label>
                        <label>
                          Height override
                          <input
                            type="number"
                            min="1"
                            value={activeFile.override?.height ?? settings.height}
                            onChange={(e) =>
                              setOverride({
                                height: Number(e.target.value),
                                ...(settings.lock
                                  ? {
                                      width: Math.max(
                                        1,
                                        Math.round(
                                          (Number(e.target.value) * activeFile.width) /
                                            activeFile.height,
                                        ),
                                      ),
                                    }
                                  : {}),
                              })
                            }
                          />
                        </label>
                      </div>
                    )}
                    <button
                      onClick={() =>
                        update((p) =>
                          p.map((x) =>
                            x.id === activeFile.id ? { ...x, override: undefined } : x,
                          ),
                        )
                      }
                    >
                      Reset override
                    </button>
                  </>
                )}
              </>
            )}
            {activeFile && mode === 'resize' && (
              <div className="note">
                Expected result:{' '}
                {(() => {
                  try {
                    return dimensions(activeFile.width, activeFile.height, {
                      ...settings,
                      ...activeFile.override,
                    }).join(' × ');
                  } catch {
                    return 'Invalid settings';
                  }
                })()}
              </div>
            )}
            <button className="reset" onClick={() => setSettings(defaults)}>
              <Icon name="settings" /> Reset settings
            </button>
          </section>
        </div>
        <div className="actionbar">
          <span role="status" aria-live="polite">
            {message}
          </span>
          <div>
            <button
              onClick={() => {
                setSelected(
                  files
                    .filter((x) => x.status === 'error' || x.status === 'cancelled')
                    .map((x) => x.id),
                );
                setDialog('metadata');
              }}
              disabled={!files.some((x) => x.status === 'error' || x.status === 'cancelled')}
            >
              <Icon name="error" /> Retry failed
            </button>
            <button onClick={() => setDialog('transfer')} disabled={!files.some((x) => x.result)}>
              <Icon name="right" /> Send to {mode === 'convert' ? 'Resizer' : 'Converter'}
            </button>
            <button
              onClick={() =>
                void download(
                  files.filter((x) => (selected.length ? selected.includes(x.id) : true)),
                )
              }
              disabled={!files.some((x) => x.result)}
            >
              <Icon name="download" /> Download {selected.length ? 'selected' : 'all'}
            </button>
            {selected.length > 0 && (
              <button onClick={() => void download(files)} disabled={!files.some((x) => x.result)}>
                <Icon name="zip" /> Download all
              </button>
            )}
            {busy ? (
              <button className="primary" onClick={() => abort.current?.abort()}>
                <Icon name="close" /> Cancel
              </button>
            ) : (
              <button
                className="primary"
                onClick={() => setDialog('metadata')}
                disabled={!files.length}
              >
                <Icon name={mode === 'convert' ? 'convert' : 'resize'} />{' '}
                {mode === 'convert' ? 'Convert' : 'Resize'}
              </button>
            )}
          </div>
        </div>
      </main>
      <div className="toolfoot">
        <Link to="/">
          <Icon name="home" /> AllTools home
        </Link>
        <span>
          <Icon name="lock" /> Files stay on your device
        </span>
      </div>
      {dialog === 'metadata' && (
        <Dialog title="Metadata choice — required for this run" close={() => setDialog(null)}>
          <p>
            <Icon name="privacy" /> Choose how this run handles metadata. Available EXIF, location,
            camera and date information:
          </p>
          <div className="metadata-list">
            {files
              .filter((x) => (selected.length ? selected.includes(x.id) : true))
              .map((s) => (
                <p key={s.id}>
                  <strong>{s.stem}:</strong>{' '}
                  {s.metadata.present
                    ? s.metadata.summary.join(' · ')
                    : 'No supported descriptive metadata detected.'}
                  {s.animated && <strong> Animated: first displayed frame only.</strong>}
                </p>
              ))}
          </div>
          <p>
            Output is drawn into a new canvas and encoded without supported EXIF or GPS metadata.
            Browser-managed structural data and color information may remain. Preservation and
            location-only removal are unavailable with this encoder.
          </p>
          {needsGifFormat && (
            <p className="warning">
              GIF output is unavailable. Choose a supported output format before processing these
              GIF files.
            </p>
          )}
          {needsAlphaChoice && (
            <div className="warning">
              <p>
                JPEG and 24-bit BMP cannot keep transparency. Transparent areas will use this
                background color:
              </p>
              <input
                type="color"
                aria-label="Transparency background"
                value={settings.background}
                onChange={(e) => set({ background: e.target.value })}
              />
              <label className="check">
                <input
                  type="checkbox"
                  checked={alphaApproved}
                  onChange={(e) => setAlphaApproved(e.target.checked)}
                />{' '}
                I agree to replace transparency in opaque outputs.
              </label>
            </div>
          )}
          {files.some((x) => (selected.length ? selected.includes(x.id) : true) && x.animated) && (
            <label className="check warning">
              <input
                type="checkbox"
                checked={animationApproved}
                onChange={(e) => setAnimationApproved(e.target.checked)}
              />{' '}
              I agree to extract the first displayed frame of animated images.
            </label>
          )}
          <div className="dialogactions">
            <button onClick={() => setDialog(null)}>Cancel</button>
            <button
              className="primary"
              onClick={() => void run()}
              disabled={
                needsGifFormat ||
                (needsAlphaChoice && !alphaApproved) ||
                (files.some(
                  (x) => (selected.length ? selected.includes(x.id) : true) && x.animated,
                ) &&
                  !animationApproved)
              }
            >
              <Icon name="privacy" /> Remove supported metadata and{' '}
              {mode === 'convert' ? 'convert' : 'resize'}
            </button>
          </div>
        </Dialog>
      )}
      {dialog === 'clear' && (
        <Dialog title="Clear workspace?" close={() => setDialog(null)}>
          <p>This discards all files and results from this tool.</p>
          <button onClick={() => setDialog(null)}>Keep workspace</button>
          <button
            onClick={() => {
              files.forEach(release);
              update(() => []);
              setSelected([]);
              setActive('');
              setDialog(null);
            }}
          >
            <Icon name="remove" /> Clear workspace
          </button>
        </Dialog>
      )}
      {dialog === 'transfer' && (
        <Dialog title="Send results to other tool" close={() => setDialog(null)}>
          <p>
            Keep this workspace after sending successful {selected.length ? 'selected' : 'all'}{' '}
            results?
          </p>
          <button onClick={() => setDialog(null)}>Cancel</button>
          <button
            onClick={() => {
              setClearAfterTransfer(false);
              if (targetCount) setDialog('transfer-destination');
              else goTransfer(false, false);
            }}
          >
            Keep previous workspace
          </button>
          <button
            onClick={() => {
              setClearAfterTransfer(true);
              if (targetCount) setDialog('transfer-destination');
              else goTransfer(false, true);
            }}
          >
            Clear previous workspace
          </button>
        </Dialog>
      )}
      {dialog === 'transfer-destination' && (
        <Dialog title="Destination workspace" close={() => setDialog(null)}>
          <p>
            The other tool has {targetCount} file(s). Add the transferred results or replace its
            workspace?
          </p>
          <button onClick={() => setDialog(null)}>Cancel</button>
          <button onClick={() => goTransfer(false)}>Add</button>
          <button onClick={() => goTransfer(true)}>Replace</button>
        </Dialog>
      )}
      {dialog === 'help' && (
        <Dialog title="AllTools Help" close={() => setDialog(null)}>
          <p>
            Add images with the button, drag and drop, or paste. Select files with checkboxes.
            Processing starts only when you choose the main action and confirm metadata handling.
          </p>
          <p>
            Ctrl/Cmd+O: Open · Ctrl/Cmd+Enter: Process · Ctrl/Cmd+Shift+S: Download · Delete: Remove
            selected · Ctrl/Cmd+0: Reset zoom · Escape: Close or cancel.
          </p>
          <button onClick={() => setDialog(null)}>
            <Icon name="close" /> Close
          </button>
        </Dialog>
      )}
    </div>
  );
}
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(new Blob([blob], { type: 'application/octet-stream' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

try {
  localStorage.removeItem('alltools-theme');
} catch {
  /* Storage can be unavailable. */
}
createRoot(document.getElementById('root')!).render(<App />);
