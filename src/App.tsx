import { useCallback, useState } from 'react';
import { ChevronDown, ChevronRight, Download, FileCode2 } from 'lucide-react';
import { Header } from './components/Header';
import { CalculatorPreview } from './components/CalculatorPreview';
import { DownloadModal } from './components/DownloadModal';
import {
  APP_META,
  DOWNLOAD_BUILDS,
  triggerBuildDownload,
  type DownloadBuild,
} from './config/download';

function WindowsLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 3.6 10.6 2.4v8.3H2V3.6Zm9.8-1.4L22 .8v9.9H11.8V2.2ZM2 12h8.6v8.4L2 19.2V12Zm9.8 0H22v10l-10.2-1.4V12Z" />
    </svg>
  );
}

const SHORTCUTS = [
  { key: '0 – 9', action: 'Enter digits' },
  { key: '+  −  *  /', action: 'Choose arithmetic operator' },
  { key: 'Enter or =', action: 'Calculate result' },
  { key: '.', action: 'Insert decimal point' },
  { key: 'Backspace', action: 'Delete last digit' },
  { key: 'Delete', action: 'Clear current entry (CE)' },
  { key: 'Esc', action: 'Clear all (C)' },
];

const REQUIREMENTS = [
  { label: 'Operating system', value: 'Windows 10 or Windows 11' },
  { label: 'Architecture', value: '64-bit (x64)' },
  { label: 'Package format', value: 'Native desktop executable (.exe)' },
  { label: 'Internet connection', value: 'Not required (runs fully offline)' },
];

const CAPABILITIES = [
  {
    index: '01.',
    title: 'Direct desktop execution',
    description:
      'Launch Native Calculator as a native Windows .exe without browser tabs, sign-ins, or background bloat.',
  },
  {
    index: '02.',
    title: 'High-contrast dark interface',
    description:
      'Matte charcoal canvas with oversized white numerals and evenly spaced buttons designed for quick visual scanning.',
  },
  {
    index: '03.',
    title: 'Complete everyday controls',
    description:
      'Addition, subtraction, multiplication, division, decimal input, sign toggle (+/−), entry clear (CE), full clear (C), and backspace.',
  },
];

export default function App() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [showOwnerSetup, setShowOwnerSetup] = useState(false);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    mode: 'started' | 'missing';
    build: DownloadBuild | null;
  }>({
    isOpen: false,
    mode: 'started',
    build: null,
  });

  const primaryBuild = DOWNLOAD_BUILDS[0];

  const handleDownload = useCallback(async (build: DownloadBuild) => {
    setIsDownloading(true);
    try {
      const result = await triggerBuildDownload(build);
      setModalState({
        isOpen: true,
        mode: result.status,
        build: result.build,
      });
    } finally {
      setIsDownloading(false);
    }
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      <Header
        onPrimaryDownload={() => handleDownload(primaryBuild)}
        isDownloading={isDownloading}
      />

      <main>
        {/* Hero & Primary Windows Download Section */}
        <section
          id="download"
          className="border-b border-[#2a313c] bg-[#0d1117] pb-20 pt-14 md:pb-24 md:pt-16"
        >
          <div className="mx-auto grid max-w-6xl items-stretch gap-12 px-6 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-medium text-[#4da3e8]">
                Windows desktop release
              </p>

              <h1 className="font-display text-balance mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-[#e6edf3]">
                Download Native Calculator
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9ba3b0]">
                A clean, fast, dark-themed calculator built for Windows. Grab the executable directly and start calculating offline in seconds.
              </p>

              {/* VS Code-style Primary Download Panel */}
              <div className="mt-8 overflow-hidden rounded-md border border-[#2a313c] bg-[#161b22]">
                <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#0078d4]/15 text-[#4da3e8]">
                      <WindowsLogo className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#e6edf3]">
                        Windows
                      </h2>
                      <p className="mt-0.5 text-sm text-[#9ba3b0]">
                        {APP_META.platform}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownload(primaryBuild)}
                    disabled={isDownloading}
                    className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-md bg-[#0078d4] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1a86dc] active:bg-[#0066b8] disabled:opacity-70"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isDownloading ? 'Preparing download...' : 'Download for Windows'}
                    </span>
                  </button>
                </div>

                {/* Installer Build Rows matching code.visualstudio.com/download */}
                <div className="divide-y divide-[#2a313c] border-t border-[#2a313c] bg-[#12161d]">
                  {DOWNLOAD_BUILDS.map((build) => (
                    <div
                      key={build.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#e6edf3]">
                          {build.label}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#768390]">
                          {build.filename}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-xs text-[#9ba3b0]">
                          {build.architecture}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDownload(build)}
                          disabled={isDownloading}
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-[#3a4454] bg-[#1c222b] px-3.5 py-1.5 text-xs font-medium text-[#e6edf3] transition-colors duration-150 hover:border-[#4c5a6e] hover:bg-[#242c38] disabled:opacity-70"
                        >
                          <Download className="h-3.5 w-3.5 text-[#4da3e8]" aria-hidden="true" />
                          <span>{build.format}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clean unboxed metadata row */}
              <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9ba3b0] tabular-nums">
                <span>Version {APP_META.version}</span>
                <span aria-hidden="true">·</span>
                <span>{APP_META.license}</span>
                <span aria-hidden="true">·</span>
                <span>Offline desktop app</span>
                <span aria-hidden="true">·</span>
                <a
                  href="#releases"
                  className="text-[#4da3e8] underline-offset-4 hover:underline"
                >
                  Release notes
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CalculatorPreview />
            </div>
          </div>
        </section>

        {/* Capabilities & Keyboard Shortcuts (Asymmetric 2-column layout) */}
        <section className="border-b border-[#2a313c] bg-[#0d1117] py-20">
          <div className="mx-auto grid max-w-6xl gap-14 px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-balance text-2xl font-bold tracking-tight text-[#e6edf3] sm:text-3xl">
                Built to stay out of your way
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#9ba3b0]">
                No menus buried under scientific modes you did not ask for. Just the core controls laid out with crisp spacing.
              </p>

              <div className="mt-10 divide-y divide-[#2a313c] border-y border-[#2a313c]">
                {CAPABILITIES.map((item) => (
                  <div key={item.index} className="grid gap-2 py-6 sm:grid-cols-[3rem_1fr] sm:gap-4">
                    <span className="font-mono text-sm font-medium text-[#4da3e8] tabular-nums">
                      {item.index}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#e6edf3]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#9ba3b0]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-md border border-[#2a313c] bg-[#161b22] p-6">
                <h3 className="font-display text-lg font-semibold text-[#e6edf3]">
                  Keyboard shortcuts
                </h3>
                <p className="mt-1 text-sm text-[#9ba3b0]">
                  Test these right now in the interactive preview above.
                </p>

                <dl className="mt-6 divide-y divide-[#2a313c] border-t border-[#2a313c]">
                  {SHORTCUTS.map((shortcut) => (
                    <div
                      key={shortcut.key}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <dt className="text-[#c9d1d9]">{shortcut.action}</dt>
                      <dd className="shrink-0 rounded border border-[#3a4454] bg-[#0d1117] px-2 py-1 font-mono text-xs text-[#e6edf3]">
                        {shortcut.key}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* System Requirements & Owner Setup */}
        <section id="requirements" className="border-b border-[#2a313c] bg-[#0d1117] py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#e6edf3] sm:text-3xl">
                System requirements
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9ba3b0]">
                Designed to run cleanly on modern Windows desktops and laptops.
              </p>

              <dl className="mt-6 divide-y divide-[#2a313c] border-y border-[#2a313c]">
                {REQUIREMENTS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-2 sm:gap-4"
                  >
                    <dt className="text-sm text-[#9ba3b0]">{row.label}</dt>
                    <dd className="text-sm font-medium text-[#e6edf3]">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#e6edf3] sm:text-3xl">
                Installing your build
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9ba3b0]">
                Three quick steps from download to desktop.
              </p>

              <ol className="mt-6 space-y-4">
                <li className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#4da3e8] tabular-nums">
                    1.
                  </span>
                  <p className="text-sm leading-relaxed text-[#c9d1d9]">
                    Select <strong className="font-semibold text-[#e6edf3]">Download for Windows</strong> above to save <span className="font-mono text-xs text-[#e6edf3]">native-calculator.exe</span>.
                  </p>
                </li>
                <li className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#4da3e8] tabular-nums">
                    2.
                  </span>
                  <p className="text-sm leading-relaxed text-[#c9d1d9]">
                    Double-click the downloaded file to launch Native Calculator on Windows 10 or 11.
                  </p>
                </li>
                <li className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#4da3e8] tabular-nums">
                    3.
                  </span>
                  <p className="text-sm leading-relaxed text-[#c9d1d9]">
                    Pin it to your taskbar or Start menu for instant offline access anytime.
                  </p>
                </li>
              </ol>

              {/* Collapsible Site Owner Guide */}
              <div className="mt-8 rounded-md border border-[#2a313c] bg-[#161b22]">
                <button
                  type="button"
                  onClick={() => setShowOwnerSetup((prev) => !prev)}
                  aria-expanded={showOwnerSetup}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-medium text-[#e6edf3] transition-colors duration-150 hover:bg-[#1c222b]"
                >
                  <span className="flex items-center gap-2.5">
                    <FileCode2 className="h-4 w-4 text-[#4da3e8]" aria-hidden="true" />
                    <span>How to attach your .exe file</span>
                  </span>
                  {showOwnerSetup ? (
                    <ChevronDown className="h-4 w-4 text-[#9ba3b0]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#9ba3b0]" aria-hidden="true" />
                  )}
                </button>

                {showOwnerSetup && (
                  <div className="space-y-3 border-t border-[#2a313c] px-5 py-4 text-sm text-[#c9d1d9]">
                    <p className="leading-relaxed">
                      Drop your executable into the project folder using this exact filename:
                    </p>
                    <pre className="overflow-x-auto rounded border border-[#2a313c] bg-[#0d1117] px-3.5 py-2.5 font-mono text-xs text-[#e6edf3]">
                      public/downloads/native-calculator.exe
                    </pre>
                    <p className="text-xs leading-relaxed text-[#9ba3b0]">
                      To use a different filename or link directly to an external host such as GitHub Releases, edit <code className="font-mono text-[#c9d1d9]">src/config/download.ts</code>. Every Download button updates automatically.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Release Notes */}
        <section id="releases" className="bg-[#0d1117] py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-6 border-b border-[#2a313c] pb-8 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#e6edf3] sm:text-3xl">
                  Release notes
                </h2>
                <p className="mt-2 text-sm text-[#9ba3b0]">
                  Version history and changes for Native Calculator.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDownload(primaryBuild)}
                disabled={isDownloading}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#0078d4] px-5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1a86dc] active:bg-[#0066b8] disabled:opacity-70"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download v{APP_META.version}</span>
              </button>
            </div>

            <article className="grid gap-6 py-8 md:grid-cols-12">
              <div className="md:col-span-3">
                <h3 className="font-display text-lg font-semibold text-[#e6edf3] tabular-nums">
                  Version {APP_META.version}
                </h3>
                <p className="mt-1 text-sm text-[#9ba3b0]">
                  {APP_META.releaseDate}
                </p>
              </div>

              <div className="space-y-4 md:col-span-9">
                <p className="text-sm leading-relaxed text-[#c9d1d9]">
                  Initial desktop release of Native Calculator for Windows 10 and Windows 11.
                </p>
                <ul className="list-disc space-y-2 pl-5 text-sm text-[#9ba3b0] marker:text-[#4da3e8]">
                  <li>Dark minimal window with crisp white display readout and responsive 4-column button grid.</li>
                  <li>Standard arithmetic operations (+, −, ×, /), decimal input, and positive/negative sign toggle (+/−).</li>
                  <li>Dedicated Clear (C), Clear Entry (CE), and Backspace controls for fast corrections.</li>
                </ul>
              </div>
            </article>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#2a313c] bg-[#0a0e13] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href="#top"
              className="font-display inline-flex items-center gap-2 text-sm font-bold text-[#e6edf3]"
            >
              <img
                src="/assets/aistudio/Code_Generated_Image__1__6ad8d696.png"
                alt=""
                width={20}
                height={20}
                referrerPolicy="no-referrer"
                className="h-5 w-5 shrink-0 rounded object-contain"
              />
              <span>Native Calculator</span>
            </a>
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-xs text-[#9ba3b0]">
              <a href="#download" className="hover:text-[#e6edf3]">
                Download
              </a>
              <a href="#preview" className="hover:text-[#e6edf3]">
                Preview
              </a>
              <a href="#requirements" className="hover:text-[#e6edf3]">
                Requirements
              </a>
              <a href="#releases" className="hover:text-[#e6edf3]">
                Releases
              </a>
            </nav>
          </div>

          <p className="text-xs text-[#768390]">
            © 2026 Native Calculator · Windows Desktop App
          </p>
        </div>
      </footer>

      <DownloadModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        build={modalState.build}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
        onRetry={(build) => handleDownload(build)}
      />
    </div>
  );
}
