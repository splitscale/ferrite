'use client';

import { Badge, OverflowTags } from '@splitscale/ferrite';

const TAGS = ['ingest', 'orders', 'billing', 'etl', 'nightly', 'eu-west', 'prod', 'pii', 'archived'];

export function OverflowTagsMinVisible() {
  return (
    <div className="w-40">
      <OverflowTags
        items={TAGS}
        minVisibleItems={2}
        visibleItemRenderer={(tag) => <Badge key={tag}>{tag}</Badge>}
        overflowRenderer={(hidden) => <Badge intent="primary">+{hidden.length}</Badge>}
      />
    </div>
  );
}
