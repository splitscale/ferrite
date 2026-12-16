import {
  FALLBACK_FONT_MONO,
  FALLBACK_FONT_SANS,
  FONT_MONO_VARIABLE,
  FONT_SANS_VARIABLE,
  HIDDEN_PROBE_STYLE,
  INTENT_NAMES,
  INTENT_VARIABLES,
  THEME_VARIABLES,
} from '@/registry/ferrite/lib/constants/canvas-grid';
import type { CanvasGridIntent, CanvasGridTheme } from '@/registry/ferrite/lib/types/canvas-grid';
import type { IntentColors, ThemeResolveOptions } from '@/registry/ferrite/lib/types/canvas-grid-engine';

function resolveColor({ probe, variable }: { probe: HTMLElement; variable: string }): string {
  probe.style.color = '';
  probe.style.color = `var(${variable})`;

  return getComputedStyle(probe).color;
}

function resolveFont({ host, variable, fallback }: { host: HTMLElement; variable: string; fallback: string }): string {
  const value = getComputedStyle(host).getPropertyValue(variable).trim();

  return value === '' ? fallback : value;
}

function resolveIntentColors({
  probe,
  pick,
}: {
  probe: HTMLElement;
  pick: (intent: CanvasGridIntent) => string;
}): IntentColors {
  const entries = INTENT_NAMES.map((intent) => [
    intent,
    resolveColor({ probe, variable: pick(intent) }),
  ]);

  return Object.fromEntries(entries) as IntentColors;
}

export function resolveCanvasGridTheme({ host }: ThemeResolveOptions): CanvasGridTheme {
  const probe = document.createElement('div');
  probe.style.cssText = HIDDEN_PROBE_STYLE;
  probe.setAttribute('aria-hidden', 'true');
  host.appendChild(probe);

  const color = (variable: string): string => resolveColor({ probe, variable });
  const theme: CanvasGridTheme = {
    surface: color(THEME_VARIABLES.surface),
    surfaceRaised: color(THEME_VARIABLES.surfaceRaised),
    surfaceHover: color(THEME_VARIABLES.surfaceHover),
    surfaceSelected: color(THEME_VARIABLES.surfaceSelected),
    border: color(THEME_VARIABLES.border),
    borderStrong: color(THEME_VARIABLES.borderStrong),
    text: color(THEME_VARIABLES.text),
    textMuted: color(THEME_VARIABLES.textMuted),
    focusRing: color(THEME_VARIABLES.focusRing),
    onIntent: color(THEME_VARIABLES.onIntent),
    intent: resolveIntentColors({ probe, pick: (intent) => INTENT_VARIABLES[intent].base }),
    intentText: resolveIntentColors({ probe, pick: (intent) => INTENT_VARIABLES[intent].text }),
    intentSubtle: resolveIntentColors({ probe, pick: (intent) => INTENT_VARIABLES[intent].subtle }),
    fontSans: resolveFont({ host, variable: FONT_SANS_VARIABLE, fallback: FALLBACK_FONT_SANS }),
    fontMono: resolveFont({ host, variable: FONT_MONO_VARIABLE, fallback: FALLBACK_FONT_MONO }),
  };

  host.removeChild(probe);

  return theme;
}
