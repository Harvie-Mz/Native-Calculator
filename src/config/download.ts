export interface DownloadBuild {
  id: 'installer';
  label: string;
  architecture: string;
  format: string;
  filename: string;
  /**
   * Drop your .exe file into `public/downloads/` matching this filename,
   * OR replace this path with a direct HTTPS download URL (e.g. GitHub Releases).
   */
  url: string;
  summary: string;
  sizeNote: string;
  sha256: string;
}

export const APP_META = {
  name: 'Native Calculator',
  version: '1.0.0',
  releaseDate: 'December 2026',
  platform: 'Windows 10 / 11 (64-bit)',
  license: 'Freeware',
};

export const DOWNLOAD_BUILDS: DownloadBuild[] = [
  {
    id: 'installer',
    label: 'Windows x64 Installer',
    architecture: '64-bit',
    format: '.exe',
    filename: 'native-calculator.exe',
    url: '/downloads/native-calculator.exe',
    summary: 'Standard desktop executable ready to run on Windows 10 and Windows 11.',
    sizeNote: 'Set size in src/config/download.ts',
    sha256: 'Add your SHA-256 hash in src/config/download.ts',
  },
];

export type DownloadTriggerResult =
  | { status: 'started'; build: DownloadBuild }
  | { status: 'missing'; build: DownloadBuild };

/**
 * Verifies the configured .exe exists (and is not an SPA index.html fallback)
 * before triggering the automatic browser download.
 */
export async function triggerBuildDownload(
  build: DownloadBuild
): Promise<DownloadTriggerResult> {
  const isExternal = /^https?:\/\//i.test(build.url);

  if (isExternal) {
    startAnchorDownload(build.url, build.filename);
    return { status: 'started', build };
  }

  try {
    const response = await fetch(build.url, { method: 'HEAD', cache: 'no-store' });
    const contentType = (response.headers.get('content-type') || '').toLowerCase();

    if (!response.ok || contentType.includes('text/html')) {
      return { status: 'missing', build };
    }

    startAnchorDownload(build.url, build.filename);
    return { status: 'started', build };
  } catch {
    return { status: 'missing', build };
  }
}

function startAnchorDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
