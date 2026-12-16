import { Badge } from '@splitscale/ferrite';
import { STATUS_META } from '@/lib/constants/pipeline-runs';
import type { RunStatus } from '@/lib/types/pipeline-runs';

export function StatusBadge({ status }: { status: RunStatus }) {
  const { label, intent, icon: Icon } = STATUS_META[status];
  return (
    <Badge variant="ghost" intent={intent}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}
