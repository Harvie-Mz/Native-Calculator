import { Download } from 'lucide-react';

interface HeaderProps {
  onPrimaryDownload: () => void;
  isDownloading: boolean;
}

export function Header({ onPrimaryDownload, isDownloading }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#2a313c] bg-[#0d1117]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="font-display inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-[#e6edf3] transition-colors duration-150 hover:text-white"
        >
          <img
            src="/assets/aistudio/Code_Generated_Image__1__6ad8d696.png"
            alt=""
            width={28}
            height={28}
            referrerPolicy="no-referrer"
            className="h-7 w-7 shrink-0 rounded-md object-contain"
          />
          <span>Native Calculator</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#9ba3b0] md:flex"
        >
          <a
            href="#download"
            className="shrink-0 whitespace-nowrap underline-offset-8 transition-colors duration-150 hover:text-[#e6edf3] hover:underline"
          >
            Download
          </a>
          <a
            href="#preview"
            className="shrink-0 whitespace-nowrap underline-offset-8 transition-colors duration-150 hover:text-[#e6edf3] hover:underline"
          >
            Preview
          </a>
          <a
            href="#requirements"
            className="shrink-0 whitespace-nowrap underline-offset-8 transition-colors duration-150 hover:text-[#e6edf3] hover:underline"
          >
            Requirements
          </a>
          <a
            href="#releases"
            className="shrink-0 whitespace-nowrap underline-offset-8 transition-colors duration-150 hover:text-[#e6edf3] hover:underline"
          >
            Releases
          </a>
        </nav>

        <button
          type="button"
          onClick={onPrimaryDownload}
          disabled={isDownloading}
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-[#0078d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1a86dc] active:bg-[#0066b8] disabled:opacity-70"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{isDownloading ? 'Checking...' : 'Download .exe'}</span>
        </button>
      </div>
    </header>
  );
}
