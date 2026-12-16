import type { CellPosition, GridRegion, RegionBounds } from '@/registry/ferrite/lib/types/canvas-grid-engine';

export function getRegionBounds(region: GridRegion): RegionBounds {
  return {
    firstRow: Math.min(region.anchor.rowIndex, region.focus.rowIndex),
    lastRow: Math.max(region.anchor.rowIndex, region.focus.rowIndex),
    firstColumn: Math.min(region.anchor.dataIndex, region.focus.dataIndex),
    lastColumn: Math.max(region.anchor.dataIndex, region.focus.dataIndex),
  };
}

export function isInsideRegion({
  region,
  position,
}: {
  region: GridRegion | null;
  position: CellPosition;
}): boolean {
  if (region === null) return false;

  const bounds = getRegionBounds(region);

  return (
    position.rowIndex >= bounds.firstRow &&
    position.rowIndex <= bounds.lastRow &&
    position.dataIndex >= bounds.firstColumn &&
    position.dataIndex <= bounds.lastColumn
  );
}

export function isSingleCellRegion(region: GridRegion): boolean {
  return (
    region.anchor.rowIndex === region.focus.rowIndex &&
    region.anchor.dataIndex === region.focus.dataIndex
  );
}

export function collapseRegion(position: CellPosition): GridRegion {
  return { anchor: position, focus: position };
}

export function extendRegion({
  region,
  focus,
}: {
  region: GridRegion | null;
  focus: CellPosition;
}): GridRegion {
  return { anchor: region?.anchor ?? focus, focus };
}
