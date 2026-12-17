import type { CollectionKey } from './storeLogic';

export type MediaQueueTarget = 'product' | 'story' | 'both' | 'hero';

export interface MediaQueueItem {
  localId: string;
  fileName: string;
  kind: 'image' | 'video';
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
  durationSec?: number;
  previewUrl: string;
  posterPreviewUrl?: string;
  uploadBlob: Blob;
  posterBlob?: Blob;
  title: string;
  price: string;
  collection: CollectionKey;
  colorName: string;
  colorHex: string;
  target: MediaQueueTarget;
  status: 'ready' | 'uploading' | 'done' | 'error';
  error?: string;
}

export interface BulkUrlDraft {
  title: string;
  price: number;
  collection: CollectionKey;
  mediaUrl: string;
  posterUrl?: string;
  kind: 'image' | 'video';
  colorName: string;
  colorHex: string;
}

export function getNextHeroSlideIndex(current: number, total: number, delta = 1): number {
  if (!Number.isFinite(total) || total <= 1) return 0;
  const safeCurrent = ((Math.trunc(current) % total) + total) % total;
  return (safeCurrent + delta + total) % total;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function calculateSavingsPercent(originalBytes: number, optimizedBytes: number): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  if (optimizedBytes >= originalBytes) return 0;
  return Math.round(((originalBytes - optimizedBytes) / originalBytes) * 100);
}

export function titleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\b(mp4|mov|webm|jpg|jpeg|png|webp|img|vid|wa\d+)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'Conjunto Infantil Afeto Kids';
  return cleaned
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
    .slice(0, 72);
}

export function slugifyTitle(input: string): string {
  const base = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || 'peca-afeto-kids';
}

export function isSafeMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isLikelyVideoUrl(url: string): boolean {
  const clean = url.split('#')[0].split('?')[0].toLowerCase();
  return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov');
}

export function parseCollectionCode(raw: string | undefined): CollectionKey {
  const norm = (raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();
  if (norm.includes('TEMAT')) return 'TEMATICOS';
  if (norm.includes('BASIC') || norm.includes('ALGOD') || norm.includes('KIT')) return 'BASICOS';
  return 'VERAO';
}

/**
 * Parses bulk lines formatted as:
 *   URL
 * OR:
 *   Nome; Preço; Coleção; URL (; PosterURL opcional)
 */
export function parseBulkMediaLines(
  rawText: string,
  defaults: { price: number; collection: CollectionKey; colorName: string; colorHex: string },
): { items: BulkUrlDraft[]; errors: string[] } {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const items: BulkUrlDraft[] = [];
  const errors: string[] = [];

  lines.forEach((line, idx) => {
    const parts = line.includes(';')
      ? line.split(';').map((p) => p.trim())
      : line.includes('|')
        ? line.split('|').map((p) => p.trim())
        : [line];

    if (parts.length === 1) {
      const url = parts[0];
      if (!isSafeMediaUrl(url)) {
        errors.push(`Linha ${idx + 1}: link inválido (${url.slice(0, 40)}).`);
        return;
      }
      const urlTail = url.split('?')[0].split('#')[0].split('/').pop() ?? 'Conjunto Infantil';
      items.push({
        title: titleFromFilename(urlTail),
        price: defaults.price,
        collection: defaults.collection,
        mediaUrl: url,
        kind: isLikelyVideoUrl(url) ? 'video' : 'image',
        colorName: defaults.colorName,
        colorHex: defaults.colorHex,
      });
      return;
    }

    const title = parts[0] || `Conjunto Infantil ${idx + 1}`;
    const parsedPrice = Number((parts[1] ?? '').replace(',', '.').replace(/[^0-9.]/g, ''));
    const price = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : defaults.price;
    const hasCollectionCol = parts.length >= 4;
    const collection = hasCollectionCol ? parseCollectionCode(parts[2]) : defaults.collection;
    const mediaUrl = hasCollectionCol ? parts[3] : parts[2];
    const posterUrl = hasCollectionCol && parts[4] && isSafeMediaUrl(parts[4]) ? parts[4] : undefined;

    if (!mediaUrl || !isSafeMediaUrl(mediaUrl)) {
      errors.push(`Linha ${idx + 1}: URL inválida para "${title}".`);
      return;
    }

    items.push({
      title: title.slice(0, 80),
      price: Math.round(price * 100) / 100,
      collection,
      mediaUrl,
      posterUrl,
      kind: isLikelyVideoUrl(mediaUrl) ? 'video' : 'image',
      colorName: defaults.colorName,
      colorHex: defaults.colorHex,
    });
  });

  return { items, errors };
}

/**
 * Compresses an image File in-browser to lightweight WebP (max dimension 1000px)
 * so high-resolution phone/camera photos shrink by 85-97% before upload.
 */
export async function compressImageToWebP(
  file: File,
  maxDimension = 1000,
  quality = 0.82,
): Promise<{ blob: Blob; width: number; height: number; previewUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1200) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contexto gráfico indisponível.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const webpBlob = await new Promise<Blob>((resolve) => {
      canvas.toBlob(
        (b) => {
          if (b) {
            resolve(b);
            return;
          }
          canvas.toBlob((fallback) => resolve(fallback ?? file), 'image/jpeg', 0.84);
        },
        'image/webp',
        quality,
      );
    });

    const finalBlob = webpBlob.size > 0 && webpBlob.size < file.size ? webpBlob : file;
    const previewUrl = URL.createObjectURL(finalBlob);
    return { blob: finalBlob, width, height, previewUrl };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Generates a lightweight WebP poster frame from a local video File so stories
 * render an instant crisp thumbnail before streaming video bytes.
 */
export async function extractVideoPoster(
  file: File,
  maxDimension = 640,
): Promise<{
  posterBlob?: Blob;
  posterPreviewUrl?: string;
  width: number;
  height: number;
  durationSec: number;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => resolve(), 3500);
      video.onloadeddata = () => {
        window.clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('Não foi possível ler os metadados do vídeo.'));
      };
    });

    const durationSec = Number.isFinite(video.duration) ? Math.round(video.duration) : 0;
    const rawW = video.videoWidth || 540;
    const rawH = video.videoHeight || 960;
    const scale = Math.min(1, maxDimension / Math.max(rawW, rawH));
    const width = Math.max(1, Math.round(rawW * scale));
    const height = Math.max(1, Math.round(rawH * scale));

    if (video.readyState >= 2) {
      try {
        video.currentTime = Math.min(0.4, Math.max(0, (video.duration || 1) * 0.1));
        await new Promise<void>((resolve) => {
          const timer = window.setTimeout(() => resolve(), 800);
          video.onseeked = () => {
            window.clearTimeout(timer);
            resolve();
          };
        });
      } catch {
        // Seek optional
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx || video.videoWidth === 0) {
      return { width, height, durationSec };
    }
    ctx.drawImage(video, 0, 0, width, height);

    const posterBlob = await new Promise<Blob | undefined>((resolve) => {
      canvas.toBlob((b) => resolve(b ?? undefined), 'image/webp', 0.78);
    });

    return {
      posterBlob,
      posterPreviewUrl: posterBlob ? URL.createObjectURL(posterBlob) : undefined,
      width,
      height,
      durationSec,
    };
  } catch {
    return { width: 540, height: 960, durationSec: 0 };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
