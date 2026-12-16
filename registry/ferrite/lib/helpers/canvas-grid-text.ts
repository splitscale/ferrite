import { ELLIPSIS, TEXT_CACHE_LIMIT } from '@/registry/ferrite/lib/constants/canvas-grid';
import type { FitTextOptions } from '@/registry/ferrite/lib/types/canvas-grid-engine';

const KEY_SEPARATOR = '\u0000';
const fitCache = new Map<string, string>();
const widthCache = new Map<string, number>();

function rememberBounded<Value>(cache: Map<string, Value>, key: string, value: Value): Value {
  if (cache.size >= TEXT_CACHE_LIMIT) cache.clear();
  cache.set(key, value);

  return value;
}

export function measureTextWidth({
  ctx,
  text,
  font,
}: Pick<FitTextOptions, 'ctx' | 'text' | 'font'>): number {
  const key = `${font}${KEY_SEPARATOR}${text}`;
  const cached = widthCache.get(key);

  if (cached !== undefined) return cached;

  ctx.font = font;

  return rememberBounded(widthCache, key, ctx.measureText(text).width);
}

function truncateToWidth({ ctx, text, font, maxWidth }: FitTextOptions): string {
  let low = 0;
  let high = text.length;

  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const candidate = `${text.slice(0, middle)}${ELLIPSIS}`;

    if (measureTextWidth({ ctx, text: candidate, font }) <= maxWidth) low = middle;
    else high = middle - 1;
  }

  return low === 0 ? ELLIPSIS : `${text.slice(0, low)}${ELLIPSIS}`;
}

export function fitText(options: FitTextOptions): string {
  const { ctx, text, font, maxWidth } = options;
  const key = `${font}${KEY_SEPARATOR}${Math.floor(maxWidth)}${KEY_SEPARATOR}${text}`;
  const cached = fitCache.get(key);

  if (cached !== undefined) return cached;

  const fits = measureTextWidth({ ctx, text, font }) <= maxWidth;
  const fitted = fits ? text : truncateToWidth(options);

  return rememberBounded(fitCache, key, fitted);
}

export function clearTextCaches(): void {
  fitCache.clear();
  widthCache.clear();
}

export function getTextCacheSize(): number {
  return fitCache.size + widthCache.size;
}
