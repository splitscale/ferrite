'use client';

import { useCallback, useState, type Ref } from 'react';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  useToast,
} from '@splitscale/ferrite';
import type { CanvasGridCellInfo, CanvasGridHandle } from '@splitscale/ferrite-grid';
import type { MouseEvent as ReactMouseEvent, RefObject } from 'react';
import { DroneGrid } from '@/components/fleet-ops/drone-grid';
import { ACTIONS_COLUMN_ID, FILL_HEIGHT } from '@/lib/constants/fleet';
import { deleteDrones, groundDrones, releasePayload, resolveTargetIds, returnToBase } from '@/lib/helpers/fleet-actions';
import { formatCount } from '@/lib/helpers/fleet-hud';
import { cellText, openMenuAtPointer } from '@/lib/helpers/fleet-menu';
import type { DroneRow, DroneStore, StreamState } from '@/lib/types/fleet';

interface DroneContextMenuProps {
  store: DroneStore;
  stream: StreamState;
  handleRef: RefObject<CanvasGridHandle | null>;
  height: number | typeof FILL_HEIGHT;
}

type CellTarget = CanvasGridCellInfo<DroneRow> | null;

export function DroneContextMenu({ store, stream, handleRef, height }: DroneContextMenuProps) {
  const [target, setTarget] = useState<CellTarget>(null);
  const { toast } = useToast();

  const handleContextMenu = useCallback((info: CellTarget) => setTarget(info), []);
  const handleCellClick = useCallback((info: CanvasGridCellInfo<DroneRow>, event: ReactMouseEvent<HTMLElement>) => {
    if (info.columnId === ACTIONS_COLUMN_ID) openMenuAtPointer(event);
  }, []);

  const targetIds = () => (target ? resolveTargetIds({ store, rowId: target.rowId }) : []);
  const apply = (action: typeof returnToBase, message: string) => {
    const changed = action({ store, rowIds: targetIds() });
    toast({ title: `${message} ${formatCount(changed)} drones`, intent: 'success' });
  };
  const copyCell = async () => {
    if (!target) return;
    await navigator.clipboard.writeText(cellText({ row: target.row, columnId: target.columnId }));
    toast({ title: 'Copied cell', intent: 'success' });
  };
  const copySelection = async () => {
    await handleRef.current?.copySelection();
    toast({ title: 'Copied selection', intent: 'success' });
  };
  const selectRow = () => {
    if (target) store.setSelectedIds([...store.getSelectedIds(), target.rowId]);
  };
  const removeTarget = () => {
    const removed = deleteDrones({ store, rowIds: targetIds() });
    toast({ title: `Deleted ${formatCount(removed)} drones`, intent: 'danger' });
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger className="block h-full min-h-0 w-full">
        <DroneGrid
          store={store}
          stream={stream}
          handleRef={handleRef as Ref<CanvasGridHandle>}
          height={height}
          onCellClick={handleCellClick}
          onCellContextMenu={handleContextMenu}
        />
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={copyCell}>Copy cell</ContextMenuItem>
        <ContextMenuItem onClick={copySelection}>Copy selection</ContextMenuItem>
        <ContextMenuItem onClick={selectRow}>Select row</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => apply(returnToBase, 'Returned to base')}>Return to base</ContextMenuItem>
        <ContextMenuItem onClick={() => apply(groundDrones, 'Grounded')}>Ground</ContextMenuItem>
        <ContextMenuItem onClick={() => apply(releasePayload, 'Released payload on')}>Release payload</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem intent="danger" onClick={removeTarget}>
          Delete drone
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
