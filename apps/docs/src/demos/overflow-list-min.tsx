'use client';

import { Badge, OverflowList } from '@splitscale/ferrite';

const TAGS = ['ingest', 'orders', 'billing', 'etl', 'nightly', 'eu-west', 'prod', 'pii', 'archived'];

export function OverflowListMinVisible() {
  return (
    <div className="w-40">
      <OverflowList
        items={TAGS}
        minVisibleItems={2}
        visibleItemRenderer={(tag) => <Badge key={tag}>{tag}</Badge>}
        overflowRenderer={(hidden) => <Badge intent="primary">+{hidden.length}</Badge>}
      />
    </div>
  );
}
