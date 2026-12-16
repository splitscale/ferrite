import type { ActionNodeType, ApprovalNodeType, ConditionNodeType, TriggerNodeType } from '@splitscale/ferrite-blocks';

export type WorkflowPhase = 'matching' | 'waiting' | 'posting' | 'posted' | 'rejected';

export type WorkflowNode = TriggerNodeType | ActionNodeType | ConditionNodeType | ApprovalNodeType;
