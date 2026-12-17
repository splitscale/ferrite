interface Sparkline {
  readonly line: string;
  readonly area: string;
}

export function toSparkline({ values, width, height }: { values: readonly number[]; width: number; height: number }): Sparkline {
  const lowest = Math.min(...values);
  const range = Math.max(...values) - lowest || 1;
  const step = width / Math.max(1, values.length - 1);
  const points = values.map((value, index) => `${index * step},${height - ((value - lowest) / range) * height}`);
  const line = `M${points.join("L")}`;
  return { line, area: `${line}L${width},${height}L0,${height}Z` };
}
