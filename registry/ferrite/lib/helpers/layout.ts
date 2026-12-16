import type { CSSProperties } from 'react';
import { STICKY_Z_INDEX } from '@/registry/ferrite/lib/constants/data-grid';
import type { ColumnLayout } from '@/registry/ferrite/lib/types/layout';

export function frozenStyle(layout: ColumnLayout): CSSProperties {
  return layout.isFrozen ? { position: 'sticky', left: layout.left, zIndex: STICKY_Z_INDEX } : {};
}
