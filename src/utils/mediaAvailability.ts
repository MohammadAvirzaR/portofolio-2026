// @ts-expect-error Build-time Node builtin; @types/node is not installed in project dependencies.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
// @ts-expect-error Build-time Node builtin; @types/node is not installed in project dependencies.
import path from 'node:path';
import type {
  DocumentationMediaItem,
  HeroPortraitResolved,
  PortfolioEntry,
} from '../data/portfolio';

declare const process: { cwd(): string };

interface FsDirentLike {
  name: string;
  isFile(): boolean;
}

export interface ResolvedMediaAsset {
  src: string;
  filename: string;
  ext: string;
  type: 'image' | 'video';
  width: number;
  height: number;
}

const IMAGE_EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm']);
const FALLBACK_DIMENSIONS = { width: 1280, height: 720 };
const HERO_PORTRAIT_REGEX = /^hero-portrait\.(webp|png|jpe?g)$/i;
const HERO_PORTRAIT_PREFERENCE = ['.webp', '.png', '.jpg', '.jpeg'];

const UPPERCASE_TOKENS = new Set([
  'api',
  'ci',
  'cd',
  'css',
  'ghcr',
  'hb',
  'html',
  'hud',
  'ml',
  'nb',
  'php',
  'rbac',
  'rest',
  'svm',
  'trpl',
  'ue5',
  'ugm',
  'ui',
]);

function matchesBytes(buffer: Uint8Array, offset: number, expected: number[]): boolean {
  if (offset + expected.length > buffer.length) return false;
  for (let i = 0; i < expected.length; i++) {
    if (buffer[offset + i] !== expected[i]) return false;
  }
  return true;
}

function parsePngDimensions(buffer: Uint8Array): { width: number; height: number } | null {
  if (buffer.length < 24) return null;
  if (!matchesBytes(buffer, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return null;
  }
  if (!matchesBytes(buffer, 12, [0x49, 0x48, 0x44, 0x52])) {
    return null;
  }
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  return width > 0 && height > 0 ? { width, height } : null;
}

function isJpegSofMarker(marker: number): boolean {
  return (
    marker === 0xc0 ||
    marker === 0xc1 ||
    marker === 0xc2
  );
}

function parseJpegDimensions(buffer: Uint8Array): { width: number; height: number } | null {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return null;
  }
  let offset = 2;
  while (offset + 1 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset++;
      continue;
    }
    while (offset < buffer.length && buffer[offset] === 0xff) {
      offset++;
    }
    if (offset >= buffer.length) break;

    const marker = buffer[offset++];
    // Stop at EOI (0xD9) or SOS (0xDA) entropy stream
    if (marker === 0xd9 || marker === 0xda) break;
    // Standalone markers without payload length
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      continue;
    }
    if (offset + 2 > buffer.length) break;

    const segLength = (buffer[offset] << 8) | buffer[offset + 1];
    if (segLength < 2) return null;

    if (isJpegSofMarker(marker)) {
      if (offset + 7 > buffer.length) return null;
      const height = (buffer[offset + 3] << 8) | buffer[offset + 4];
      const width = (buffer[offset + 5] << 8) | buffer[offset + 6];
      return width > 0 && height > 0 ? { width, height } : null;
    }

    offset += segLength;
  }
  return null;
}

function parseWebpDimensions(buffer: Uint8Array): { width: number; height: number } | null {
  if (buffer.length < 25) return null;
  if (
    !matchesBytes(buffer, 0, [0x52, 0x49, 0x46, 0x46]) ||
    !matchesBytes(buffer, 8, [0x57, 0x45, 0x42, 0x50])
  ) {
    return null;
  }

  // VP8 (lossy)
  if (matchesBytes(buffer, 12, [0x56, 0x50, 0x38, 0x20])) {
    if (buffer.length < 30) return null;
    const isKeyframe = (buffer[20] & 0x01) === 0;
    if (!isKeyframe || !matchesBytes(buffer, 23, [0x9d, 0x01, 0x2a])) {
      return null;
    }
    const width = (buffer[26] | (buffer[27] << 8)) & 0x3fff;
    const height = (buffer[28] | (buffer[29] << 8)) & 0x3fff;
    return width > 0 && height > 0 ? { width, height } : null;
  }

  // VP8L (lossless)
  if (matchesBytes(buffer, 12, [0x56, 0x50, 0x38, 0x4c])) {
    if (buffer.length < 25 || buffer[20] !== 0x2f) return null;
    const width = (buffer[21] | ((buffer[22] & 0x3f) << 8)) + 1;
    const height =
      (((buffer[22] & 0xc0) >> 6) | (buffer[23] << 2) | ((buffer[24] & 0x0f) << 10)) + 1;
    return width > 0 && height > 0 ? { width, height } : null;
  }

  // VP8X (extended)
  if (matchesBytes(buffer, 12, [0x56, 0x50, 0x38, 0x58])) {
    if (buffer.length < 30) return null;
    const width = (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16)) + 1;
    const height = (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16)) + 1;
    return width > 0 && height > 0 ? { width, height } : null;
  }

  return null;
}

/** Parse pixel dimensions from PNG, JPEG, or WebP binary headers without external dependencies. */
export function parseImageDimensions(
  buffer: Uint8Array,
  ext: string
): { width: number; height: number } | null {
  const normalizedExt = ext.startsWith('.') ? ext.toLowerCase() : `.${ext.toLowerCase()}`;
  if (normalizedExt === '.png') {
    return parsePngDimensions(buffer);
  }
  if (normalizedExt === '.jpg' || normalizedExt === '.jpeg') {
    return parseJpegDimensions(buffer);
  }
  if (normalizedExt === '.webp') {
    return parseWebpDimensions(buffer);
  }
  return null;
}

/** Scan `public/media/` at Astro SSG build time and resolve supported images and video clips. */
export function scanPublicMediaDirectory(publicDir?: string): ResolvedMediaAsset[] {
  const resolvedPublicDir: string =
    publicDir ?? (path.resolve(process.cwd(), 'public') as string);
  const mediaDir: string = path.join(resolvedPublicDir, 'media') as string;
  if (!existsSync(mediaDir)) {
    return [];
  }
  try {
    if (!statSync(mediaDir).isDirectory()) {
      return [];
    }
  } catch {
    return [];
  }

  const dirents = (readdirSync(mediaDir, { withFileTypes: true }) as FsDirentLike[])
    .filter((entry: FsDirentLike) => entry.isFile())
    .map((entry: FsDirentLike) => entry.name)
    .sort((a: string, b: string) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );

  const resolved: ResolvedMediaAsset[] = [];

  for (const filename of dirents) {
    const ext = (path.extname(filename) as string).toLowerCase();
    const isImage = IMAGE_EXTENSIONS.has(ext);
    const isVideo = VIDEO_EXTENSIONS.has(ext);
    if (!isImage && !isVideo) {
      continue;
    }

    let dimensions = FALLBACK_DIMENSIONS;
    if (isImage) {
      try {
        const buffer = readFileSync(path.join(mediaDir, filename)) as Uint8Array;
        dimensions = parseImageDimensions(buffer, ext) ?? FALLBACK_DIMENSIONS;
      } catch {
        dimensions = FALLBACK_DIMENSIONS;
      }
    }

    resolved.push({
      src: `/media/${filename}`,
      filename,
      ext,
      type: isImage ? 'image' : 'video',
      width: dimensions.width,
      height: dimensions.height,
    });
  }

  return resolved;
}

function getBasenameLower(filename: string): string {
  const ext = path.extname(filename) as string;
  return filename.slice(0, filename.length - ext.length).toLowerCase();
}

function formatReadableSuffix(filename: string, entry: PortfolioEntry, index: number): string {
  const baseLower = getBasenameLower(filename);
  const codePrefix = `${entry.code.toLowerCase().replace(/_/g, '-')}-`;
  const idPrefix = `${entry.id.toLowerCase()}-`;

  let tail = baseLower;
  if (tail.startsWith(codePrefix)) {
    tail = tail.slice(codePrefix.length);
  } else if (tail.startsWith(idPrefix)) {
    tail = tail.slice(idPrefix.length);
  }

  if (!tail || /^[0-9]+$/.test(tail) || tail.length === 1) {
    return `Frame ${index + 1}`;
  }

  const words = tail
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase();
      if (UPPERCASE_TOKENS.has(lower)) {
        return lower.toUpperCase();
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    });

  return words.length > 0 ? words.join(' ') : `Frame ${index + 1}`;
}

function resolveHeroPortrait(assets: ResolvedMediaAsset[]): HeroPortraitResolved | null {
  const candidates = assets.filter(
    (asset) => asset.type === 'image' && HERO_PORTRAIT_REGEX.test(asset.filename)
  );
  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    const rankA = HERO_PORTRAIT_PREFERENCE.indexOf(a.ext);
    const rankB = HERO_PORTRAIT_PREFERENCE.indexOf(b.ext);
    return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB);
  });

  const portrait = candidates[0];
  return {
    src: portrait.src,
    alt: 'Portrait of Mohammad Avirza Radyatanza',
    caption: 'Mohammad Avirza Radyatanza — Software Engineer & MBUGM Chairman',
    width: portrait.width,
    height: portrait.height,
  };
}

/** Match scanned `public/media/` assets to the hero portrait and the 13 portfolio entries. */
export function buildPortfolioMediaMap(
  entries: PortfolioEntry[],
  assets: ResolvedMediaAsset[]
): {
  heroPortrait: HeroPortraitResolved | null;
  mediaByEntryId: Record<string, DocumentationMediaItem[]>;
} {
  const heroPortrait = resolveHeroPortrait(assets);
  const mediaByEntryId: Record<string, DocumentationMediaItem[]> = {};

  for (const entry of entries) {
    const codePrefix = `${entry.code.toLowerCase().replace(/_/g, '-')}-`;
    const idPrefix = `${entry.id.toLowerCase()}-`;
    const curatedBySrc = new Map((entry.media ?? []).map((item) => [item.src, item]));

    const entryAssets = assets.filter((asset) => {
      if (HERO_PORTRAIT_REGEX.test(asset.filename)) return false;
      const lowerName = asset.filename.toLowerCase();
      return lowerName.startsWith(codePrefix) || lowerName.startsWith(idPrefix);
    });

    const videoBasenames = new Set<string>();
    const imagePosterByBasename = new Map<string, string>();
    for (const asset of entryAssets) {
      const base = getBasenameLower(asset.filename);
      if (asset.type === 'video') {
        videoBasenames.add(base);
      } else if (asset.type === 'image' && !imagePosterByBasename.has(base)) {
        imagePosterByBasename.set(base, asset.src);
      }
    }

    const resolvedItems: DocumentationMediaItem[] = [];
    for (const asset of entryAssets) {
      const curated = curatedBySrc.get(asset.src);
      const base = getBasenameLower(asset.filename);

      // Pair same-basename image as video poster without emitting a duplicate card unless curated.
      if (asset.type === 'image' && videoBasenames.has(base) && !curated) {
        continue;
      }

      const itemIndex = resolvedItems.length;
      const label = formatReadableSuffix(asset.filename, entry, itemIndex);
      const posterSrc =
        asset.type === 'video'
          ? (curated?.posterSrc ?? imagePosterByBasename.get(base))
          : curated?.posterSrc;

      resolvedItems.push({
        id: curated?.id ?? `${entry.id}-${base}`,
        type: asset.type,
        src: asset.src,
        ...(posterSrc ? { posterSrc } : {}),
        alt: curated?.alt ?? `${entry.title} (${entry.period}) — ${label}`,
        title: curated?.title ?? `${entry.title} · ${label}`,
        caption:
          curated?.caption ?? `${entry.title} · ${entry.organizationOrStack} (${entry.period})`,
        width: asset.type === 'image' ? asset.width : (curated?.width ?? asset.width),
        height: asset.type === 'image' ? asset.height : (curated?.height ?? asset.height),
      });
    }

    mediaByEntryId[entry.id] = resolvedItems;
  }

  return { heroPortrait, mediaByEntryId };
}
