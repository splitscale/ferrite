import type { CellPosition } from '@/lib/types/region';

export interface EditState extends CellPosition {
  initial: string | undefined;
}
