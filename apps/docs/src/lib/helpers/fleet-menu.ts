import { CONTEXT_MENU_EVENT } from '@/lib/constants/fleet';
import { findDroneColumn } from '@/lib/helpers/fleet-columns';
import type { DroneRow } from '@/lib/types/fleet';
import type { MouseEvent as ReactMouseEvent } from 'react';

export function openMenuAtPointer(event: ReactMouseEvent<HTMLElement>): void {
  event.target.dispatchEvent(
    new MouseEvent(CONTEXT_MENU_EVENT, {
      bubbles: true,
      cancelable: true,
      clientX: event.clientX,
      clientY: event.clientY,
    }),
  );
}

export function cellText({ row, columnId }: { row: DroneRow; columnId: string }): string {
  return findDroneColumn(columnId)?.getText?.(row) ?? '';
}
