'use client';

import { useState } from 'react';
import { TagsInput, TagsInputInput, TagsInputItem, TagsInputList } from '@splitscale/ferrite';

const INITIAL_LABELS = ['etl', 'nightly', 'warehouse'];

export function TagsInputBasic() {
  const [labels, setLabels] = useState(INITIAL_LABELS);
  return (
    <TagsInput values={labels} onValuesChange={setLabels} className="w-96">
      <TagsInputList>
        {labels.map((label, index) => (
          <TagsInputItem key={`${label}-${index}`} value={label} index={index} />
        ))}
      </TagsInputList>
      <TagsInputInput placeholder="Add label" />
    </TagsInput>
  );
}
