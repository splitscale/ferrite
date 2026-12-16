export const DOT_GRID = 3;

const LAST = DOT_GRID - 1;
const CENTER = LAST / 2;
const PERIMETER = LAST * 4;

export type SpinnerPattern = "wave" | "ripple" | "scan" | "orbit";

export interface SpinnerDot {
  key: string;
  row: number;
  column: number;
  phase: number | null;
}

interface DotPosition {
  row: number;
  column: number;
}

function getOrbitPhase({ row, column }: DotPosition): number | null {
  if (row === 0) return column / PERIMETER;
  if (column === LAST) return (LAST + row) / PERIMETER;
  if (row === LAST) return (LAST * 3 - column) / PERIMETER;
  if (column === 0) return (PERIMETER - row) / PERIMETER;
  return null;
}

const PHASES: Readonly<Record<SpinnerPattern, (position: DotPosition) => number | null>> = {
  wave: ({ row, column }) => (row + column) / (LAST * 2 + 1),
  ripple: ({ row, column }) => Math.hypot(row - CENTER, column - CENTER) / DOT_GRID,
  scan: ({ row }) => row / DOT_GRID,
  orbit: getOrbitPhase,
};

export function buildSpinnerDots(pattern: SpinnerPattern): SpinnerDot[] {
  return Array.from({ length: DOT_GRID ** 2 }, (_, index) => {
    const position = { row: Math.floor(index / DOT_GRID), column: index % DOT_GRID };
    return { key: `${position.row}-${position.column}`, ...position, phase: PHASES[pattern](position) };
  });
}
