import {
  BAR_COLOR_VARIABLES,
  DARK_SCHEME_QUERY,
  FALLBACK_BAR_COLOR,
  THEME_ATTRIBUTES,
} from '@/registry/ferrite/lib/constants/bar-chart';
import type { BarChartColors, BarChartIntent } from '@/registry/ferrite/lib/types/bar-chart';

const colorCache = new Map<BarChartIntent, BarChartColors>();
const themeListeners = new Set<() => void>();
let themeObserver: MutationObserver | null = null;
let schemeQuery: MediaQueryList | null = null;

function handleThemeChange(): void {
  colorCache.clear();
  themeListeners.forEach((listener) => listener());
}

function startObservingTheme(): void {
  if (themeObserver || typeof document === 'undefined') return;

  themeObserver = new MutationObserver(handleThemeChange);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: THEME_ATTRIBUTES,
  });

  if (typeof window.matchMedia === 'function') {
    schemeQuery = window.matchMedia(DARK_SCHEME_QUERY);
    schemeQuery.addEventListener('change', handleThemeChange);
  }
}

function stopObservingTheme(): void {
  themeObserver?.disconnect();
  themeObserver = null;
  schemeQuery?.removeEventListener('change', handleThemeChange);
  schemeQuery = null;
}

export function subscribeToTheme(listener: () => void): () => void {
  startObservingTheme();

  themeListeners.add(listener);

  return () => {
    themeListeners.delete(listener);

    if (themeListeners.size === 0) stopObservingTheme();
  };
}

function readVariable(
  style: CSSStyleDeclaration,
  name: string,
): string {
  const value = style.getPropertyValue(name).trim();

  return value === '' ? FALLBACK_BAR_COLOR : value;
}

function resolveColors(intent: BarChartIntent): BarChartColors {
  const style = getComputedStyle(document.documentElement);
  const names = BAR_COLOR_VARIABLES[intent];

  return {
    base: readVariable(style, names.base),
    strong: readVariable(style, names.strong),
  };
}

export function getBarChartColors(intent: BarChartIntent): BarChartColors {
  const cached = colorCache.get(intent);

  if (cached) return cached;

  const resolved = resolveColors(intent);
  colorCache.set(intent, resolved);

  return resolved;
}
