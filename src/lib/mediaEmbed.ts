import { isSafeExternalUrl } from '../types';

const DRIVE_HOSTS = new Set(['drive.google.com', 'docs.google.com']);
const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']);

function safeParseUrl(raw: string): URL | null {
  if (!isSafeExternalUrl(raw)) return null;
  try {
    return new URL(raw.trim());
  } catch {
    return null;
  }
}

/**
 * Extracts a Google Drive file ID from common share/view/open URLs.
 */
export function getGoogleDriveFileId(rawUrl: string): string | null {
  const parsed = safeParseUrl(rawUrl);
  if (!parsed || !DRIVE_HOSTS.has(parsed.hostname.toLowerCase())) return null;

  // Format: /file/d/<FILE_ID>/view or /preview
  const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileMatch?.[1]) return fileMatch[1];

  // Format: /document/d/<FILE_ID> or /presentation/d/<FILE_ID>
  const docMatch = parsed.pathname.match(/\/(?:document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]{10,})/);
  if (docMatch?.[1]) return docMatch[1];

  // Format: ?id=<FILE_ID>
  const idParam = parsed.searchParams.get('id');
  if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) return idParam;

  return null;
}

/**
 * Returns an embeddable preview URL for Google Drive PDFs or direct HTTPS PDF links.
 */
export function getPdfEmbedUrl(rawUrl: string): string | null {
  const parsed = safeParseUrl(rawUrl);
  if (!parsed) return null;

  const driveId = getGoogleDriveFileId(rawUrl);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/preview`;
  }

  // Direct PDF links served over HTTPS can be embedded cleanly
  if (parsed.protocol === 'https:' && parsed.pathname.toLowerCase().endsWith('.pdf')) {
    return parsed.toString();
  }

  return null;
}

/**
 * Returns a direct download URL for Google Drive PDFs, or falls back to the original safe URL.
 */
export function getPdfDownloadUrl(rawUrl: string): string | null {
  const parsed = safeParseUrl(rawUrl);
  if (!parsed) return null;

  const driveId = getGoogleDriveFileId(rawUrl);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${driveId}`;
  }

  return parsed.toString();
}

/**
 * Extracts a YouTube 11-character video ID from standard watch, share, shorts, or embed URLs.
 */
export function getYouTubeVideoId(rawUrl: string): string | null {
  const parsed = safeParseUrl(rawUrl);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return null;

  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\//, '').split('/')[0];
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  }

  // youtube.com/watch?v=<ID>
  const vParam = parsed.searchParams.get('v');
  if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

  // youtube.com/embed/<ID> or /shorts/<ID> or /live/<ID>
  const pathMatch = parsed.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
  if (pathMatch?.[1]) return pathMatch[1];

  return null;
}

/**
 * Returns a privacy-enhanced YouTube embed URL if the URL resolves to a valid YouTube video ID.
 */
export function getYouTubeEmbedUrl(rawUrl: string): string | null {
  const id = getYouTubeVideoId(rawUrl);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}`;
}
