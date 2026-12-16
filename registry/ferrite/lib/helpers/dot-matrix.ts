export const DOT_MATRIX_SIZE = 5;

const LAST = DOT_MATRIX_SIZE - 1;
const CENTER = LAST / 2;
const PERIMETER = LAST * 4;

export type DotMatrixPattern = "wave" | "ripple" | "scan" | "orbit";

export interface MatrixDot {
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

const PHASES: Readonly<Record<DotMatrixPattern, (position: DotPosition) => number | null>> = {
  wave: ({ row, column }) => (row + column) / (LAST * 2 + 1),
  ripple: ({ row, column }) => Math.hypot(row - CENTER, column - CENTER) / (LAST + 1),
  scan: ({ row }) => row / DOT_MATRIX_SIZE,
  orbit: getOrbitPhase,
};

export function buildDotMatrix(pattern: DotMatrixPattern): MatrixDot[] {
  return Array.from({ length: DOT_MATRIX_SIZE ** 2 }, (_, index) => {
    const position = { row: Math.floor(index / DOT_MATRIX_SIZE), column: index % DOT_MATRIX_SIZE };
    return { key: `${position.row}-${position.column}`, ...position, phase: PHASES[pattern](position) };
  });
}
