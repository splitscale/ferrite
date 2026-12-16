"use client";

import { Position, type NodeProps } from "@xyflow/react";
import { KeyRound, Link2, Table2 } from "lucide-react";
import { FlowHandle, FlowNode, FlowNodeContent, FlowNodeHeader } from "@/registry/ferrite/components/flow-node";
import type { FlowColumn, TableNodeType } from "@/registry/ferrite/lib/types/flow";

function ColumnKeyIcon({ columnKey }: { columnKey: FlowColumn["key"] }) {
  if (columnKey === "primary") return <KeyRound aria-label="Primary key" className="size-3 text-warning-text" />;
  if (columnKey === "foreign") return <Link2 aria-label="Foreign key" className="size-3 text-fg-muted" />;
  return null;
}

function ColumnRow({ column }: { column: FlowColumn }) {
  return (
    <div
      data-slot="table-node-column"
      className="relative flex h-6 items-center gap-1.5 px-2 font-mono text-2xs hover:bg-surface-hover"
    >
      <FlowHandle type="target" position={Position.Left} id={column.name} />
      <span className="inline-flex w-3 shrink-0">
        <ColumnKeyIcon columnKey={column.key} />
      </span>
      <span className="truncate">{column.name}</span>
      <span className="ml-auto text-fg-muted">{column.type}</span>
      <FlowHandle type="source" position={Position.Right} id={column.name} />
    </div>
  );
}

export function TableNode({ data, selected }: NodeProps<TableNodeType>) {
  const { name, schema, rowCount, columns } = data;
  return (
    <FlowNode selected={selected}>
      <FlowNodeHeader icon={Table2} title={name} description={schema}>
        {rowCount ? <span className="shrink-0 text-2xs tabular-nums text-fg-muted">{rowCount} rows</span> : null}
      </FlowNodeHeader>
      <FlowNodeContent className="px-0 py-1">
        {columns.map((column) => (
          <ColumnRow key={column.name} column={column} />
        ))}
      </FlowNodeContent>
    </FlowNode>
  );
}
