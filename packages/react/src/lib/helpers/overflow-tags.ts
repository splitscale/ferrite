export type Measurement = {
  available: number;
  gap: number;
  overflowWidth: number;
  itemWidths: ReadonlyArray<number>;
};

export function countFittingItems({ available, gap, overflowWidth, itemWidths }: Measurement) {
  const total = itemWidths.reduce((sum, width, index) => sum + width + (index > 0 ? gap : 0), 0);
  if (total <= available) return itemWidths.length;
  const budget = available - overflowWidth - gap;
  const fitting = itemWidths.reduce(
    (state, width) => {
      const next = state.used + width + (state.count > 0 ? gap : 0);
      return state.done || next > budget ? { ...state, done: true } : { used: next, count: state.count + 1, done: false };
    },
    { used: 0, count: 0, done: false },
  );
  return fitting.count;
}

export function listAncestors(element: HTMLElement) {
  const ancestors: HTMLElement[] = [];
  let current = element.parentElement;
  while (current) {
    ancestors.push(current);
    current = current.parentElement;
  }
  return ancestors;
}
