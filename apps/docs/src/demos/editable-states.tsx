'use client';

import { Editable, EditableInput, EditablePreview } from '@splitscale/ferrite';

export function EditableStates() {
  return (
    <div className="flex flex-col gap-2">
      <Editable placeholder="Add a description">
        <EditablePreview />
        <EditableInput />
      </Editable>
      <Editable disabled defaultValue="Archived report">
        <EditablePreview />
        <EditableInput />
      </Editable>
    </div>
  );
}
