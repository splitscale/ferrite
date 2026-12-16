import {
  AREA_HEIGHT,
  AREA_LINE_WIDTH,
  BADGE_DOT_GAP,
  BADGE_DOT_RADIUS,
  BADGE_FONT_SIZE,
  BADGE_FONT_WEIGHT,
  BADGE_HEIGHT,
  BADGE_PADDING_X,
  BADGE_RADIUS,
  BARS_DIMMED_ALPHA,
  BARS_GAP,
  BARS_HEIGHT,
  BARS_MIN_HEIGHT,
  BARS_PITCH_MAX,
  CELL_FONT_SIZE,
  CELL_PADDING_X,
  DELTA_ARROW_GAP,
  DELTA_ARROW_SIZE,
  ICON_BUTTON_FONT_SIZE,
  ICON_BUTTON_IDLE_ALPHA,
  MONO_FONT_SIZE,
  PAINTER_DEFAULT_DIGITS,
  PAINTER_DEFAULT_INTENT,
  PAINTER_DEFAULT_MAX,
  PAINTER_DEFAULT_MIN,
  PAINTER_DEFAULT_WEIGHT,
  PROGRESS_LABEL_GAP,
  PROGRESS_LABEL_WIDTH,
  PROGRESS_TRACK_HEIGHT,
  STATUS_DOT_GAP,
  STATUS_DOT_RADIUS,
  STATUS_SECONDARY_GAP,
} from '@/registry/ferrite/lib/constants/canvas-grid';
import { fitText, measureTextWidth } from '@/registry/ferrite/lib/helpers/canvas-grid-text';
import type { CanvasGridPaintContext } from '@/registry/ferrite/lib/types/canvas-grid';
import type {
  PaintAreaOptions,
  PaintBadgeOptions,
  PaintBarsOptions,
  PaintDeltaOptions,
  PaintIconButtonOptions,
  PaintProgressOptions,
  PaintStatusTextOptions,
  PaintTextOptions,
} from '@/registry/ferrite/lib/types/canvas-painters';

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function normalize({ value, min, max }: { value: number; min: number; max: number }): number {
  return max === min ? 0 : clamp01((value - min) / (max - min));
}

function buildFont({ size, weight, family }: { size: number; weight: number; family: string }): string {
  return `${weight} ${size}px ${family}`;
}

function centerY<Row>(context: CanvasGridPaintContext<Row>): number {
  return context.rect.y + context.rect.height / 2;
}

function traceRoundedRect({
  ctx,
  x,
  y,
  width,
  height,
  radius,
}: {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function traceDot({
  ctx,
  x,
  y,
  radius,
}: {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  radius: number;
}): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function paintText<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintTextOptions,
): void {
  const { ctx, rect, theme } = context;
  const { text, muted, mono, intent, weight = PAINTER_DEFAULT_WEIGHT, align = 'left' } = options;
  const font = buildFont({
    size: mono ? MONO_FONT_SIZE : CELL_FONT_SIZE,
    weight,
    family: mono ? theme.fontMono : theme.fontSans,
  });
  const maxWidth = Math.max(0, rect.width - CELL_PADDING_X * 2);
  const fitted = fitText({ ctx, text, font, maxWidth });

  ctx.font = font;
  ctx.fillStyle = intent ? theme.intentText[intent] : muted ? theme.textMuted : theme.text;
  ctx.textAlign = align;
  const x = align === 'right' ? rect.x + rect.width - CELL_PADDING_X : rect.x + CELL_PADDING_X;
  ctx.fillText(fitted, x, centerY(context));
}

export function paintBars<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintBarsOptions,
): void {
  const { ctx, rect, theme } = context;
  const {
    values,
    min = PAINTER_DEFAULT_MIN,
    max = PAINTER_DEFAULT_MAX,
    intent = PAINTER_DEFAULT_INTENT,
    highlightLast = false,
  } = options;

  if (values.length === 0) return;

  const available = rect.width - CELL_PADDING_X * 2;
  const pitch = Math.min(BARS_PITCH_MAX, available / values.length);
  const barWidth = Math.max(1, pitch - BARS_GAP);
  const baseline = centerY(context) + BARS_HEIGHT / 2;

  ctx.fillStyle = theme.intent[intent];
  values.forEach((value, index) => {
    const barHeight = Math.max(BARS_MIN_HEIGHT, normalize({ value, min, max }) * BARS_HEIGHT);
    const isDimmed = highlightLast && index < values.length - 1;
    ctx.globalAlpha = isDimmed ? BARS_DIMMED_ALPHA : 1;
    ctx.fillRect(rect.x + CELL_PADDING_X + index * pitch, baseline - barHeight, barWidth, barHeight);
  });
}

export function paintArea<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintAreaOptions,
): void {
  const { ctx, rect, theme } = context;
  const {
    values,
    min = PAINTER_DEFAULT_MIN,
    max = PAINTER_DEFAULT_MAX,
    intent = PAINTER_DEFAULT_INTENT,
  } = options;

  if (values.length < 2) return;

  const left = rect.x + CELL_PADDING_X;
  const width = rect.width - CELL_PADDING_X * 2;
  const baseline = centerY(context) + AREA_HEIGHT / 2;
  const lastIndex = values.length - 1;

  ctx.beginPath();
  values.forEach((value, index) => {
    const px = left + (index / lastIndex) * width;
    const py = baseline - normalize({ value, min, max }) * AREA_HEIGHT;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = theme.intent[intent];
  ctx.lineWidth = AREA_LINE_WIDTH;
  ctx.stroke();
  ctx.lineTo(left + width, baseline);
  ctx.lineTo(left, baseline);
  ctx.closePath();
  ctx.fillStyle = theme.intentSubtle[intent];
  ctx.fill();
}

export function paintProgress<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintProgressOptions,
): void {
  const { ctx, rect, theme } = context;
  const { value, max = PAINTER_DEFAULT_MAX, intent = PAINTER_DEFAULT_INTENT, label } = options;
  const ratio = normalize({ value, min: 0, max });
  const trackX = rect.x + CELL_PADDING_X;
  const trackWidth = Math.max(0, rect.width - CELL_PADDING_X * 2 - PROGRESS_LABEL_WIDTH);
  const trackY = centerY(context) - PROGRESS_TRACK_HEIGHT / 2;
  const text = label ?? `${Math.round(ratio * 100)}%`;

  ctx.fillStyle = theme.border;
  ctx.fillRect(trackX, trackY, trackWidth, PROGRESS_TRACK_HEIGHT);
  ctx.fillStyle = theme.intent[intent];
  ctx.fillRect(trackX, trackY, trackWidth * ratio, PROGRESS_TRACK_HEIGHT);

  ctx.font = buildFont({ size: MONO_FONT_SIZE, weight: PAINTER_DEFAULT_WEIGHT, family: theme.fontMono });
  ctx.fillStyle = theme.textMuted;
  ctx.textAlign = 'left';
  ctx.fillText(text, trackX + trackWidth + PROGRESS_LABEL_GAP, centerY(context));
}

export function paintBadge<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintBadgeOptions,
): void {
  const { ctx, rect, theme } = context;
  const { label, intent } = options;
  const font = buildFont({ size: BADGE_FONT_SIZE, weight: BADGE_FONT_WEIGHT, family: theme.fontSans });
  const dotSpace = BADGE_DOT_RADIUS * 2 + BADGE_DOT_GAP;
  const maxText = Math.max(0, rect.width - CELL_PADDING_X * 2 - BADGE_PADDING_X * 2 - dotSpace);
  const fitted = fitText({ ctx, text: label, font, maxWidth: maxText });
  const textWidth = measureTextWidth({ ctx, text: fitted, font });
  const badgeWidth = BADGE_PADDING_X * 2 + dotSpace + textWidth;
  const badgeX = rect.x + CELL_PADDING_X;
  const badgeY = centerY(context) - BADGE_HEIGHT / 2;

  traceRoundedRect({ ctx, x: badgeX, y: badgeY, width: badgeWidth, height: BADGE_HEIGHT, radius: BADGE_RADIUS });
  ctx.fillStyle = theme.intentSubtle[intent];
  ctx.fill();

  ctx.fillStyle = theme.intent[intent];
  traceDot({
    ctx,
    x: badgeX + BADGE_PADDING_X + BADGE_DOT_RADIUS,
    y: centerY(context),
    radius: BADGE_DOT_RADIUS,
  });

  ctx.font = font;
  ctx.fillStyle = theme.intentText[intent];
  ctx.textAlign = 'left';
  ctx.fillText(fitted, badgeX + BADGE_PADDING_X + dotSpace, centerY(context));
}

function traceArrow({
  ctx,
  x,
  y,
  isUp,
}: {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  isUp: boolean;
}): void {
  const direction = isUp ? -1 : 1;

  ctx.beginPath();
  ctx.moveTo(x, y + direction * DELTA_ARROW_SIZE);
  ctx.lineTo(x - DELTA_ARROW_SIZE, y - direction * DELTA_ARROW_SIZE);
  ctx.lineTo(x + DELTA_ARROW_SIZE, y - direction * DELTA_ARROW_SIZE);
  ctx.closePath();
  ctx.fill();
}

export function paintDelta<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintDeltaOptions,
): void {
  const { ctx, rect, theme } = context;
  const { value, delta, unit = '', digits = PAINTER_DEFAULT_DIGITS } = options;
  const right = rect.x + rect.width - CELL_PADDING_X;
  const hasArrow = delta !== 0;
  const arrowSpace = hasArrow ? DELTA_ARROW_SIZE * 2 + DELTA_ARROW_GAP : 0;
  const font = buildFont({ size: MONO_FONT_SIZE, weight: PAINTER_DEFAULT_WEIGHT, family: theme.fontMono });
  const text = fitText({
    ctx,
    text: `${value.toFixed(digits)}${unit}`,
    font,
    maxWidth: Math.max(0, rect.width - CELL_PADDING_X * 2 - arrowSpace),
  });

  ctx.font = font;
  ctx.fillStyle = theme.text;
  ctx.textAlign = 'right';
  ctx.fillText(text, right - arrowSpace, centerY(context));

  if (!hasArrow) return;

  const isUp = delta > 0;
  ctx.fillStyle = isUp ? theme.intent.success : theme.intent.danger;
  traceArrow({ ctx, x: right - DELTA_ARROW_SIZE, y: centerY(context), isUp });
}

export function paintStatusText<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintStatusTextOptions,
): void {
  const { ctx, rect, theme } = context;
  const { text, secondary, intent } = options;
  const left = rect.x + CELL_PADDING_X;
  const textX = left + STATUS_DOT_RADIUS * 2 + STATUS_DOT_GAP;
  const font = buildFont({ size: MONO_FONT_SIZE, weight: PAINTER_DEFAULT_WEIGHT, family: theme.fontMono });
  const maxWidth = Math.max(0, rect.x + rect.width - CELL_PADDING_X - textX);
  const fitted = fitText({ ctx, text, font, maxWidth });
  const textWidth = measureTextWidth({ ctx, text: fitted, font });

  ctx.fillStyle = theme.intent[intent];
  traceDot({ ctx, x: left + STATUS_DOT_RADIUS, y: centerY(context), radius: STATUS_DOT_RADIUS });

  ctx.font = font;
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.text;
  ctx.fillText(fitted, textX, centerY(context));

  if (!secondary) return;

  const secondaryX = textX + textWidth + STATUS_SECONDARY_GAP;
  const secondaryFont = buildFont({ size: MONO_FONT_SIZE - 1, weight: PAINTER_DEFAULT_WEIGHT, family: theme.fontSans });
  const secondaryRoom = rect.x + rect.width - CELL_PADDING_X - secondaryX;

  if (secondaryRoom <= 0) return;

  ctx.font = secondaryFont;
  ctx.fillStyle = theme.textMuted;
  ctx.fillText(fitText({ ctx, text: secondary, font: secondaryFont, maxWidth: secondaryRoom }), secondaryX, centerY(context));
}

export function paintIconButton<Row>(
  context: CanvasGridPaintContext<Row>,
  options: PaintIconButtonOptions,
): void {
  const { ctx, rect, theme, isHovered } = context;

  ctx.font = buildFont({ size: ICON_BUTTON_FONT_SIZE, weight: PAINTER_DEFAULT_WEIGHT, family: theme.fontSans });
  ctx.textAlign = 'center';
  ctx.globalAlpha = isHovered ? 1 : ICON_BUTTON_IDLE_ALPHA;
  ctx.fillStyle = isHovered ? theme.text : theme.textMuted;
  ctx.fillText(options.glyph, rect.x + rect.width / 2, centerY(context));
}
