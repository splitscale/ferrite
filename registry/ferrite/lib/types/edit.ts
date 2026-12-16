import type { CellPosition } from '@/registry/ferrite/lib/types/region';

export interface EditState extends CellPosition {
  initial: string | undefined;
}
