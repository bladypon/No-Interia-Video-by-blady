import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderOpen,
  FolderTree,
  Image as ImageIcon,
} from 'lucide-react';
import { EXTENSION_FILES, ICON_ASSETS } from './extensionFiles';

export default function App() {
  const [selectedFilePath, setSelectedFilePath] = useState<string>(EXTENSION_FILES[0].path);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [screenshotFailed, setScreenshotFailed] = useState(false);

  const activeFile =
    EXTENSION_FILES.find((file) => file.path === selectedFilePath) ?? EXTENSION_FILES[0];

  function handleDownloadClick() {
    setDownloadSuccess(true);
    window.setTimeout(() => {
      setDownloadSuccess(false);
    }, 4000);
  }

  async function handleCopyCode(path: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedPath(path);
      window.setTimeout(() => {
        setCopiedPath((current) => (current === path ? null : current));
      }, 2000);
    } catch {
      setCopiedPath(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#diagnoza"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            no interia video
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#diagnoza"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Diagnoza
            </a>
            <a
              href="#struktura"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Struktura
            </a>
            <a
              href="#ikony"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Ikony
            </a>
            <a
              href="#pliki"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Pliki źródłowe
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/no-interia-video-by-blady.zip"
              download="no-interia-video-by-blady.zip"
              onClick={handleDownloadClick}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Pobierz paczkę ZIP
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 space-y-12">
        <section id="diagnoza" className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Błąd wczytywania manifestu Chrome</span>
                <span aria-hidden="true">·</span>
                <span>Brak folderu icons/</span>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Dlaczego Chrome nie chce wczytać rozszerzenia?
              </h1>

              <p className="text-base leading-relaxed text-slate-600">
                W pliku <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm text-slate-800">manifest.json</code>{' '}
                (w sekcjach <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm text-slate-800">icons</code> oraz{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm text-slate-800">action.default_icon</code>)
                ikony wskazują ścieżkę{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm text-slate-800">icons/icon16.png</code>.
                W pobranym folderze{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm text-slate-800">
                  Interia.pl-Blokada-wideo-main
                </code>{' '}
                podfolder <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm text-slate-800">icons/</code>{' '}
                nie istnieje lub pliki PNG leżą luzem w głównym katalogu obok zbędnych plików Android Studio.
              </p>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2">
                <p className="font-semibold text-slate-900">Komunikat przeglądarki Chrome:</p>
                <p className="font-mono text-xs text-rose-700 break-all">
                  Could not load icon &apos;icons/icon16.png&apos; specified in &apos;action&apos;.
                  Nie można wczytać pliku manifestu.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-4">
              <a
                href="/no-interia-video-by-blady.zip"
                download="no-interia-video-by-blady.zip"
                onClick={handleDownloadClick}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Pobierz gotową paczkę ZIP
              </a>

              {downloadSuccess && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Pobrano no-interia-video-by-blady.zip (z manifest.json i icons/)
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
              <span>Przesłany zrzut błędu</span>
              <span className="font-mono tabular-nums">chrome://extensions</span>
            </div>

            {!screenshotFailed ? (
              <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-slate-900 flex items-center justify-center">
                <img
                  src="/assets/aistudio/Zrzut_ekranu_2026-12-12_094027_9f45def3.png"
                  alt="Zrzut ekranu z błędem wczytywania rozszerzenia w Chrome"
                  referrerPolicy="no-referrer"
                  onError={() => setScreenshotFailed(true)}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex-1 rounded-lg border border-slate-200 bg-slate-100 p-6 flex flex-col items-center justify-center text-center text-sm text-slate-600">
                <AlertCircle className="h-8 w-8 text-slate-400 mb-2" aria-hidden="true" />
                <p>Nie udało się załadować podglądu zrzutu ekranu.</p>
              </div>
            )}

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Rozwiązanie ręczne: utwórz folder <code className="font-mono text-slate-700">icons</code>{' '}
              wewnątrz <code className="font-mono text-slate-700">Interia.pl-Blokada-wideo-main</code>{' '}
              i przenieś do niego 4 pliki <code className="font-mono text-slate-700">icon*.png</code>,
              a następnie kliknij „Spróbuj jeszcze raz”.
            </p>
          </div>
        </section>

        <section id="struktura" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Porównanie układu plików
            </h2>
            <span className="text-xs text-slate-500 font-mono">Manifest V3</span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-rose-700">
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                <span>Obecny folder (błąd w Chrome)</span>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-6 text-slate-700 font-mono">
{`Interia.pl-Blokada-wideo-main/
├── manifest.json       (szuka icons/icon16.png)
├── content.js
├── styles.css
├── popup.html          (szuka icons/icon48.png)
├── popup.js
├── icon16.png          <-- leży luzem poza icons/
├── icon32.png          <-- leży luzem poza icons/
├── icon48.png          <-- leży luzem poza icons/
├── icon128.png         <-- leży luzem poza icons/
├── build.gradle.kts    (zbędny plik Android)
└── settings.gradle.kts (zbędny plik Android)`}
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <FolderTree className="h-4 w-4" aria-hidden="true" />
                <span>Poprawna paczka ZIP (działa od razu)</span>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-6 text-slate-700 font-mono">
{`no-interia-video-by-blady/
├── manifest.json
├── content.js
├── styles.css
├── popup.html
├── popup.js
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png`}
              </pre>
            </div>
          </div>
        </section>

        <section id="ikony" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-900">
              Zweryfikowane ikony w paczce
            </h2>
            <span className="text-xs text-slate-500">
              Wszystkie 4 pliki PNG są poprawne i zostaną umieszczone w katalogu icons/
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ICON_ASSETS.map((icon) => (
              <div
                key={icon.zipPath}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                  <img
                    src={icon.publicUrl}
                    alt={`Ikona ${icon.zipPath}`}
                    referrerPolicy="no-referrer"
                    className="max-h-10 max-w-10 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 font-mono truncate">
                    <ImageIcon className="h-3.5 w-3.5 text-sky-600 shrink-0" aria-hidden="true" />
                    <span className="truncate">{icon.zipPath}</span>
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-700 tabular-nums">
                    {icon.size}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 truncate" title={icon.usage}>
                    {icon.usage}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="pliki" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Podgląd plików rozszerzenia
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Kompletny kod z paczki ZIP gotowy do weryfikacji lub skopiowania.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
              {EXTENSION_FILES.map((file) => {
                const isActive = file.path === activeFile.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFilePath(file.path)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {file.path}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3">
              <div className="flex items-center gap-2 text-sm">
                <FileCode2 className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                <span className="font-mono font-semibold text-slate-900">{activeFile.path}</span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-xs text-slate-600">{activeFile.description}</span>
              </div>

              <button
                type="button"
                onClick={() => handleCopyCode(activeFile.path, activeFile.content)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedPath === activeFile.path ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Skopiowano</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kopiuj kod</span>
                  </>
                )}
              </button>
            </div>

            <pre className="max-h-[420px] overflow-auto p-5 text-xs leading-6 text-slate-800 font-mono bg-white">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            Instrukcja instalacji w Google Chrome (3 kroki)
          </h2>
          <ol className="grid grid-cols-1 gap-6 md:grid-cols-3 text-sm text-slate-600">
            <li className="space-y-1.5">
              <div className="font-semibold text-slate-900 tabular-nums">
                01. Pobierz i rozpakuj ZIP
              </div>
              <p>
                Kliknij przycisk <span className="font-medium text-slate-900">Pobierz paczkę ZIP</span>{' '}
                i rozpakuj archiwum do nowego folderu na dysku (np. na Pulpicie).
              </p>
            </li>
            <li className="space-y-1.5">
              <div className="font-semibold text-slate-900 tabular-nums">
                02. Otwórz chrome://extensions
              </div>
              <p>
                Włącz przełącznik <span className="font-medium text-slate-900">Tryb dewelopera</span>{' '}
                w prawym górnym rogu strony rozszerzeń Chrome.
              </p>
            </li>
            <li className="space-y-1.5">
              <div className="font-semibold text-slate-900 tabular-nums">
                03. Załaduj rozpakowane
              </div>
              <p>
                Kliknij <span className="font-medium text-slate-900">Załaduj rozpakowane</span>{' '}
                i wskaż rozpakowany folder, w którym bezpośrednio leżą{' '}
                <code className="font-mono text-xs text-slate-800">manifest.json</code> oraz podfolder{' '}
                <code className="font-mono text-xs text-slate-800">icons/</code>.
              </p>
            </li>
          </ol>
        </section>
      </main>
    </div>
  );
}
