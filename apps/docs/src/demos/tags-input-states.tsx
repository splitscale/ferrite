'use client';

import { TagsInput, TagsInputInput, TagsInputItem, TagsInputList } from '@splitscale/ferrite';

const OWNERS = ['ana', 'li'] as const;

export function TagsInputStates() {
  return (
    <div className="flex w-96 flex-col gap-3">
      <TagsInput intent="danger" values={OWNERS}>
        <TagsInputList>
          {OWNERS.map((owner, index) => (
            <TagsInputItem key={owner} value={owner} index={index} />
          ))}
        </TagsInputList>
        <TagsInputInput placeholder="Add owner" />
      </TagsInput>
      <TagsInput disabled values={OWNERS}>
        <TagsInputList>
          {OWNERS.map((owner, index) => (
            <TagsInputItem key={owner} value={owner} index={index} />
          ))}
        </TagsInputList>
        <TagsInputInput placeholder="Locked" />
      </TagsInput>
    </div>
  );
}
