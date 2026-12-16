'use client';

import type { ApprovalDecision } from '@splitscale/ferrite-blocks';
import { addEdge, useEdgesState, useNodesState, type Connection } from '@xyflow/react';
import { useCallback, useEffect, useState } from 'react';
import { buildWorkflowEdges, buildWorkflowNodes } from '@/lib/helpers/invoice-workflow';
import type { WorkflowNode, WorkflowPhase } from '@/lib/types/invoice-workflow';

const STEP_MS = 2000;

const NEXT_PHASE: Partial<Record<WorkflowPhase, WorkflowPhase>> = { matching: 'waiting', posting: 'posted' };

export function useInvoiceWorkflow() {
  const [phase, setPhase] = useState<WorkflowPhase>('matching');
  const onDecide = useCallback(
    (decision: ApprovalDecision) => setPhase(decision === 'approved' ? 'posting' : 'rejected'),
    [],
  );
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode>(buildWorkflowNodes({ phase, onDecide }));
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildWorkflowEdges(phase));

  useEffect(() => {
    const latest = new Map(buildWorkflowNodes({ phase, onDecide }).map((node) => [node.id, node.data]));
    setNodes((current) => current.map((node) => ({ ...node, data: latest.get(node.id) ?? node.data }) as WorkflowNode));
    const animated = new Map(buildWorkflowEdges(phase).map((edge) => [edge.id, edge.animated]));
    setEdges((current) => current.map((edge) => ({ ...edge, animated: animated.get(edge.id) ?? false })));
  }, [phase, onDecide, setNodes, setEdges]);

  useEffect(() => {
    const next = NEXT_PHASE[phase];
    if (!next) return undefined;
    const timer = setTimeout(() => setPhase(next), STEP_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const onConnect = useCallback(
    (connection: Connection) => setEdges((current) => addEdge({ ...connection, type: 'smoothstep' }, current)),
    [setEdges],
  );

  return { nodes, edges, onNodesChange, onEdgesChange, onConnect, restart: () => setPhase('matching') };
}
