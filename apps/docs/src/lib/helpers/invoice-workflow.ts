import type { ApprovalDecision, FlowStatus } from '@splitscale/ferrite-blocks';
import type { Edge } from '@xyflow/react';
import { FileText, Landmark, ScanSearch } from 'lucide-react';
import type { WorkflowNode, WorkflowPhase } from '@/lib/types/invoice-workflow';

const OVER_LIMIT = 'over';
const UNDER_LIMIT = 'under';

const POSTING_STATUS: Readonly<Record<WorkflowPhase, FlowStatus>> = {
  matching: 'idle',
  waiting: 'idle',
  posting: 'running',
  posted: 'success',
  rejected: 'idle',
};

const ACTIVE_EDGE: Readonly<Record<WorkflowPhase, string | null>> = {
  matching: 'invoice-match',
  waiting: 'limit-approval',
  posting: 'approval-post',
  posted: null,
  rejected: null,
};

const EDGES: readonly Edge[] = [
  { id: 'invoice-match', source: 'invoice', target: 'match' },
  { id: 'match-limit', source: 'match', target: 'limit' },
  { id: 'limit-approval', source: 'limit', sourceHandle: OVER_LIMIT, target: 'approval' },
  { id: 'limit-post', source: 'limit', sourceHandle: UNDER_LIMIT, target: 'post' },
  { id: 'approval-post', source: 'approval', target: 'post' },
];

function getDecision(phase: WorkflowPhase): ApprovalDecision | undefined {
  if (phase === 'rejected') return 'rejected';
  return phase === 'posting' || phase === 'posted' ? 'approved' : undefined;
}

export function buildWorkflowNodes({
  phase,
  onDecide,
}: {
  phase: WorkflowPhase;
  onDecide: (decision: ApprovalDecision) => void;
}): WorkflowNode[] {
  const isMatching = phase === 'matching';
  return [
    {
      id: 'invoice',
      type: 'trigger',
      position: { x: 0, y: 80 },
      data: { label: 'Invoice received', description: 'ap@northwind.example', icon: FileText, lastRun: '2 min ago' },
    },
    {
      id: 'match',
      type: 'action',
      position: { x: 280, y: 80 },
      data: {
        label: 'Match to order',
        description: 'PO-20871',
        icon: ScanSearch,
        status: isMatching ? 'running' : 'success',
        metrics: [
          { label: 'Lines matched', value: isMatching ? '9 / 14' : '14 / 14' },
          { label: 'Difference', value: isMatching ? '–' : '$0.00' },
        ],
      },
    },
    {
      id: 'limit',
      type: 'condition',
      position: { x: 560, y: 80 },
      data: {
        label: 'Needs approval?',
        branches: [
          { id: OVER_LIMIT, label: 'Yes', expression: 'total > 10,000' },
          { id: UNDER_LIMIT, label: 'No', expression: 'otherwise' },
        ],
        matchedBranchId: isMatching ? undefined : OVER_LIMIT,
      },
    },
    {
      id: 'approval',
      type: 'approval',
      position: { x: 840, y: 0 },
      data: {
        label: 'Approve payment',
        assignee: 'Maya Chen, Finance',
        description: '$18,420.00 to Northwind Supply',
        due: 'today, 17:00',
        isReady: phase === 'waiting',
        decision: getDecision(phase),
        onDecide,
      },
    },
    {
      id: 'post',
      type: 'action',
      position: { x: 1120, y: 152 },
      data: { label: 'Post to ledger', description: 'Accounts payable', icon: Landmark, status: POSTING_STATUS[phase] },
    },
  ];
}

export function buildWorkflowEdges(phase: WorkflowPhase): Edge[] {
  return EDGES.map((edge) => ({ ...edge, type: 'smoothstep', animated: edge.id === ACTIVE_EDGE[phase] }));
}
