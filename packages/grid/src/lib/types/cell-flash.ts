export interface CellSnapshot {
  rowId: string | undefined;
  value: unknown;
}

export interface CellFlashInput extends CellSnapshot {
  enabled: boolean;
}
