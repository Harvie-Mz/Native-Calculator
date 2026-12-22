import { useEffect } from 'react';
import { Check, Copy, Download, FolderOpen, X } from 'lucide-react';
import { useState } from 'react';
import type { DownloadBuild } from '../config/download';

interface DownloadModalProps {
  isOpen: boolean;
  mode: 'started' | 'missing';
  build: DownloadBuild | null;
  onClose: () => void;
  onRetry: (build: DownloadBuild) => void;
}

export function DownloadModal({
  isOpen,
  mode,
  build,
  onClose,
  onRetry,
}: DownloadModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !build) return null;

  const expectedPath = `public/downloads/${build.filename}`;

  const handleCopyPath = async () => {
    try {
      await navigator.clipboard.writeText(expectedPath);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-md border border-[#2a313c] bg-[#161b22] p-6 text-[#e6edf3]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#0078d4]/15 text-[#4da3e8]">
              {mode === 'started' ? (
                <Download className="h-5 w-5" aria-hidden="true" />
              ) : (
                <FolderOpen className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3
                id="download-dialog-title"
                className="font-display text-lg font-semibold text-[#e6edf3]"
              >
                {mode === 'started'
                  ? 'Thanks for downloading Native Calculator'
                  : 'Download button is ready for your .exe'}
              </h3>
              <p className="mt-0.5 text-sm text-[#9ba3b0]">
                {build.label} · {build.architecture}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#9ba3b0] transition-colors duration-150 hover:bg-[#1c222b] hover:text-[#e6edf3]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {mode === 'started' ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-[#c9d1d9]">
              Your download of <span className="font-mono text-[#e6edf3]">{build.filename}</span> should begin automatically. Once saved, double-click the file on Windows to launch Native Calculator.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#2a313c] pt-4">
              <button
                type="button"
                onClick={() => onRetry(build)}
                className="whitespace-nowrap rounded-md border border-[#3a4454] bg-[#1c222b] px-4 py-2 text-sm font-medium text-[#e6edf3] transition-colors duration-150 hover:bg-[#242b36]"
              >
                Retry download
              </button>
              <button
                type="button"
                onClick={onClose}
                className="whitespace-nowrap rounded-md bg-[#0078d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1a86dc]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-[#c9d1d9]">
              No executable was found yet at the path below. Copy your file into that folder and pressing any Download button will start the download automatically.
            </p>

            <div className="flex items-center justify-between gap-2 rounded-md border border-[#2a313c] bg-[#0d1117] px-3.5 py-2.5">
              <code className="truncate font-mono text-xs text-[#e6edf3]">
                {expectedPath}
              </code>
              <button
                type="button"
                onClick={handleCopyPath}
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-2 py-1 text-xs font-medium text-[#9ba3b0] transition-colors duration-150 hover:bg-[#1c222b] hover:text-[#e6edf3]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#56d364]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy path</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#9ba3b0]">
              Hosting externally (for example GitHub Releases or Google Drive)? Update the <span className="font-mono text-[#c9d1d9]">url</span> field inside <span className="font-mono text-[#c9d1d9]">src/config/download.ts</span>.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#2a313c] pt-4">
              <button
                type="button"
                onClick={() => onRetry(build)}
                className="whitespace-nowrap rounded-md border border-[#3a4454] bg-[#1c222b] px-4 py-2 text-sm font-medium text-[#e6edf3] transition-colors duration-150 hover:bg-[#242b36]"
              >
                Check again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="whitespace-nowrap rounded-md bg-[#0078d4] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1a86dc]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
