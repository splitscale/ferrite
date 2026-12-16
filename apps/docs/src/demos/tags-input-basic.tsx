'use client';

import { useState } from 'react';
import { Field, FieldDescription, FieldLabel, TagsInput, TagsInputInput, TagsInputItem, TagsInputList } from '@splitscale/ferrite';

const INITIAL_LABELS = ['etl', 'nightly', 'warehouse'];

export function TagsInputBasic() {
  const [labels, setLabels] = useState(INITIAL_LABELS);
  return (
    <Field className="w-96">
      <FieldLabel htmlFor="pipeline-labels">Pipeline labels</FieldLabel>
      <TagsInput values={labels} onValuesChange={setLabels}>
        <TagsInputList>
          {labels.map((label, index) => (
            <TagsInputItem key={label} value={label} index={index} />
          ))}
        </TagsInputList>
        <TagsInputInput id="pipeline-labels" placeholder="Add a label" aria-describedby="pipeline-labels-hint" />
      </TagsInput>
      <FieldDescription id="pipeline-labels-hint">Press Enter or comma to add a label.</FieldDescription>
    </Field>
  );
}
