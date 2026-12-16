'use client';

import { Badge, OverflowList } from '@splitscale/ferrite';

const TAGS = ['ingest', 'orders', 'billing', 'etl', 'nightly', 'eu-west', 'prod', 'pii', 'archived'];

export function OverflowListStart() {
  return (
    <div className="w-72">
      <OverflowList
        items={TAGS}
        collapseFrom="start"
        visibleItemRenderer={(tag) => <Badge key={tag}>{tag}</Badge>}
        overflowRenderer={(hidden) => <Badge intent="primary">+{hidden.length}</Badge>}
      />
    </div>
  );
}
