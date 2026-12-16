'use client';

import { useState } from 'react';
import { Field, FieldError, FieldLabel, TagsInput, TagsInputInput, TagsInputItem, TagsInputList } from '@splitscale/ferrite';

const LOCKED_OWNERS = ['ana', 'li'] as const;
const REQUIRED_REVIEWERS = 2;

export function TagsInputStates() {
  const [reviewers, setReviewers] = useState(['ana']);
  const isShort = reviewers.length < REQUIRED_REVIEWERS;
  return (
    <div className="flex w-96 flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="reviewers">Reviewers</FieldLabel>
        <TagsInput intent={isShort ? 'danger' : 'none'} values={reviewers} onValuesChange={setReviewers}>
          <TagsInputList>
            {reviewers.map((reviewer, index) => (
              <TagsInputItem key={reviewer} value={reviewer} index={index} />
            ))}
          </TagsInputList>
          <TagsInputInput id="reviewers" placeholder="Add a reviewer" aria-invalid={isShort} />
        </TagsInput>
        {isShort ? <FieldError>Add at least {REQUIRED_REVIEWERS} reviewers.</FieldError> : null}
      </Field>
      <Field>
        <FieldLabel htmlFor="owners">Owners (locked)</FieldLabel>
        <TagsInput disabled values={LOCKED_OWNERS}>
          <TagsInputList>
            {LOCKED_OWNERS.map((owner, index) => (
              <TagsInputItem key={owner} value={owner} index={index} />
            ))}
          </TagsInputList>
          <TagsInputInput id="owners" />
        </TagsInput>
      </Field>
    </div>
  );
}
